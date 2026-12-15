BEGIN;
INSERT INTO auth.users(id,instance_id,aud,role,email) VALUES ('10000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','0001@ensaio.invalid');
INSERT INTO auth.users(id,instance_id,aud,role,email) VALUES ('10000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','0002@ensaio.invalid');
INSERT INTO auth.users(id,instance_id,aud,role,email) VALUES ('10000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','0003@ensaio.invalid');
INSERT INTO auth.users(id,instance_id,aud,role,email) VALUES ('10000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','0004@ensaio.invalid');
INSERT INTO auth.users(id,instance_id,aud,role,email) VALUES ('10000000-0000-4000-8000-000000000005','00000000-0000-0000-0000-000000000000','authenticated','authenticated','0005@ensaio.invalid');
INSERT INTO auth.users(id,instance_id,aud,role,email) VALUES ('10000000-0000-4000-8000-000000000006','00000000-0000-0000-0000-000000000000','authenticated','authenticated','0006@ensaio.invalid');
INSERT INTO public.organizations(id,slug,name) VALUES ('a0000000-0000-4000-8000-00000000000a','alfa-ensaio','Alfa (sintetica)'),('b0000000-0000-4000-8000-00000000000b','beta-ensaio','Beta (sintetica)');
COMMIT;
