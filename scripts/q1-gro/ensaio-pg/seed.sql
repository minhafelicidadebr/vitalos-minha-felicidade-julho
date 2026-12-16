-- Massa sintética do ensaio: duas organizações empresariais com Q1 e uma sem; usuários fictícios.
BEGIN;
SET LOCAL session_replication_role = replica;
INSERT INTO auth.users(id,email) VALUES
 ('20000000-0000-4000-8000-000000000001','rh-a@ensaio.invalid'),
 ('20000000-0000-4000-8000-000000000002','sst-a@ensaio.invalid'),
 ('20000000-0000-4000-8000-000000000003','colab-a@ensaio.invalid'),
 ('20000000-0000-4000-8000-000000000004','rh-b@ensaio.invalid'),
 ('20000000-0000-4000-8000-000000000005','rh-c@ensaio.invalid');
INSERT INTO public.organizations(id,slug,name,pack_id,plan) VALUES
 ('a1000000-0000-4000-8000-00000000000a','gro-alfa','Alfa (sintética)','enterprise','enterprise'),
 ('b1000000-0000-4000-8000-00000000000b','gro-beta','Beta (sintética)','enterprise','enterprise'),
 ('c1000000-0000-4000-8000-00000000000c','gro-gama','Gama sem Q1 (sintética)','enterprise','enterprise');
INSERT INTO public.profiles(id,org_id,role) VALUES
 ('20000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-00000000000a','RH_ADMIN'),
 ('20000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-00000000000a','SST_PROFISSIONAL'),
 ('20000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-00000000000a','COLABORADOR'),
 ('20000000-0000-4000-8000-000000000004','b1000000-0000-4000-8000-00000000000b','RH_ADMIN'),
 ('20000000-0000-4000-8000-000000000005','c1000000-0000-4000-8000-00000000000c','RH_ADMIN')
 ON CONFLICT (id) DO UPDATE SET org_id = EXCLUDED.org_id, role = EXCLUDED.role;
INSERT INTO public.org_module_entitlements(org_id,module,enabled,revision,updated_by) VALUES
 ('a1000000-0000-4000-8000-00000000000a','Q1',true,1,'20000000-0000-4000-8000-000000000001'),
 ('b1000000-0000-4000-8000-00000000000b','Q1',true,1,'20000000-0000-4000-8000-000000000004');
COMMIT;
