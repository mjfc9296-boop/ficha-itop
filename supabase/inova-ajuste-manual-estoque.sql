create schema if not exists inova_interno;
grant usage on schema inova_interno to authenticated;

create table public.inova_testes_log_estoque (
 id bigint generated always as identity primary key,
 solicitacao uuid not null,
 criado_em timestamptz not null default transaction_timestamp(),
 codigo text not null,
 produto text not null,
 tipo text not null check (tipo in ('entrada','saida','inventario','consumo_eps')),
 quantidade numeric(12,3) not null,
 saldo_anterior numeric(12,3) not null,
 saldo numeric(12,3) not null,
 valor numeric(12,2),
 observacao text not null default '',
 responsavel text not null,
 unique (solicitacao, codigo)
);
alter table public.inova_testes_log_estoque enable row level security;
revoke all on public.inova_testes_log_estoque from public, anon, authenticated;
grant select on public.inova_testes_log_estoque to authenticated;
grant select on public.inova_testes_log_estoque to service_role;
create policy "Administradores leem log de estoque"
on public.inova_testes_log_estoque for select to authenticated
using ((select public.inova_compras_e_administrador()));

create function inova_interno.registrar_ajuste_estoque(
 p_solicitacao uuid, p_codigo text, p_tipo text, p_quantidade numeric,
 p_valor numeric, p_observacao text
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
 ator text;
 codigo_eps text;
 produto public.inova_testes_produtos_compra%rowtype;
 eps public.inova_testes_produtos_compra%rowtype;
 saldo_novo numeric;
 taxa_eps numeric := 1;
begin
 if auth.uid() is null or not public.inova_compras_e_administrador() then
  raise exception 'Acesso restrito ao administrador.' using errcode = '42501';
 end if;
 if p_solicitacao is null or p_codigo is null or p_tipo is null
    or p_tipo not in ('entrada','saida','inventario')
    or p_quantidade is null or p_quantidade < 0 or p_quantidade > 999999999.999
    or p_quantidade <> round(p_quantidade,3)
    or (p_tipo <> 'inventario' and p_quantidade = 0)
    or (p_valor is not null and (p_valor < 0 or p_valor > 9999999999.99 or p_valor <> round(p_valor,2)))
    or length(coalesce(p_observacao,'')) > 500 then
  raise exception 'Confira o tipo, a quantidade, o valor e a observação.';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_solicitacao::text, 80421));
 if exists (select 1 from public.inova_testes_log_estoque where solicitacao=p_solicitacao) then
  if not exists (select 1 from public.inova_testes_log_estoque
   where solicitacao=p_solicitacao and codigo=p_codigo and tipo=p_tipo
     and (case when tipo='inventario' then saldo else abs(quantidade) end)=p_quantidade
     and valor is not distinct from p_valor and observacao=coalesce(p_observacao,'')) then
   raise exception 'Este identificador já foi usado em outro ajuste.';
  end if;
  return;
 end if;
 select coalesce(nome, 'Administrador') into strict ator from public.perfis where id=auth.uid();
 if p_tipo='entrada' then
  codigo_eps := case p_codigo when '01' then '12' when '02' then '13'
                              when '03' then '10' when '04' then '11' end;
 end if;
 if codigo_eps is not null and p_quantidade <> trunc(p_quantidade) then
  raise exception 'Informe uma quantidade inteira de blocos.';
 end if;
 perform 1 from public.inova_testes_produtos_compra
  where codigo in (p_codigo,codigo_eps) order by codigo for update;
 select * into produto from public.inova_testes_produtos_compra where codigo=p_codigo;
 if not found then raise exception 'Produto não encontrado.'; end if;
 if p_tipo='saida' and p_quantidade > produto.fisico-produto.reservado then
  raise exception 'Saldo disponível insuficiente para a saída.';
 end if;
 if codigo_eps is not null then
  select * into eps from public.inova_testes_produtos_compra where codigo=codigo_eps;
  if not found then raise exception 'EPS correspondente não cadastrado.'; end if;
  if p_quantidade*taxa_eps > eps.fisico-eps.reservado then
   raise exception 'Saldo disponível de EPS insuficiente para a produção.';
  end if;
  update public.inova_testes_produtos_compra set fisico=eps.fisico-p_quantidade*taxa_eps where codigo=codigo_eps;
  insert into public.inova_testes_log_estoque
   (solicitacao,codigo,produto,tipo,quantidade,saldo_anterior,saldo,observacao,responsavel)
  values (p_solicitacao,eps.codigo,eps.descricao,'consumo_eps',-p_quantidade*taxa_eps,
          eps.fisico,eps.fisico-p_quantidade*taxa_eps,'Produção de '||produto.descricao,ator);
 end if;
 saldo_novo := case p_tipo when 'entrada' then produto.fisico+p_quantidade
                when 'saida' then produto.fisico-p_quantidade else p_quantidade end;
 if saldo_novo > 999999999.999 then raise exception 'O saldo ultrapassa o limite do estoque.'; end if;
 update public.inova_testes_produtos_compra set fisico=saldo_novo where codigo=p_codigo;
 insert into public.inova_testes_log_estoque
  (solicitacao,codigo,produto,tipo,quantidade,saldo_anterior,saldo,valor,observacao,responsavel)
 values (p_solicitacao,produto.codigo,produto.descricao,p_tipo,saldo_novo-produto.fisico,
         produto.fisico,saldo_novo,p_valor,coalesce(p_observacao,''),ator);
end
$$;
revoke all on function inova_interno.registrar_ajuste_estoque(uuid,text,text,numeric,numeric,text) from public, anon;
grant execute on function inova_interno.registrar_ajuste_estoque(uuid,text,text,numeric,numeric,text) to authenticated;

create function public.inova_testes_ajustar_estoque(
 p_solicitacao uuid, p_codigo text, p_tipo text, p_quantidade numeric,
 p_valor numeric, p_observacao text
) returns void
language sql security invoker set search_path = ''
as $$
 select inova_interno.registrar_ajuste_estoque(p_solicitacao,p_codigo,p_tipo,p_quantidade,p_valor,p_observacao)
$$;
revoke all on function public.inova_testes_ajustar_estoque(uuid,text,text,numeric,numeric,text) from public, anon;
grant execute on function public.inova_testes_ajustar_estoque(uuid,text,text,numeric,numeric,text) to authenticated;
