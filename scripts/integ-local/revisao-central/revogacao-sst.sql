-- Apenas em banco descartável com a cadeia completa e identidades fictícias.
BEGIN;
DO $test$
DECLARE
  org uuid := gen_random_uuid();
  rh uuid := gen_random_uuid();
  sst uuid := gen_random_uuid();
  operator_id uuid := gen_random_uuid();
  cycle text := '2027-T1';
  v jsonb;
BEGIN
  INSERT INTO public.organizations(id,slug,name) VALUES(org,'rev-'||org,'Alfa sintética');
  INSERT INTO auth.users(id,email) SELECT id, id||'@example.invalid' FROM unnest(ARRAY[rh,sst,operator_id]) AS id;
  INSERT INTO public.profiles(id,org_id,role) VALUES (rh,org,'RH_ADMIN'),(sst,org,'SST_PROFISSIONAL')
    ON CONFLICT (id) DO UPDATE SET org_id=excluded.org_id,role=excluded.role;
  INSERT INTO public.org_module_entitlements(org_id,module,enabled,revision,updated_by)
    VALUES(org,'Q1',true,1,operator_id);
  SET LOCAL ROLE service_role;
  v:=public.q1_preparation_journal(org,rh,cycle,0,gen_random_uuid(),
    '{"kind":"declare","choice":{"kind":"catalog","key":"meetings"},"scope":"Equipe de Experiência do Usuário"}');
  IF v->>'status' IS DISTINCT FROM 'ready' THEN RAISE EXCEPTION 'preparação'; END IF;
  v:=public.q1_technical_review(org,cycle,operator_id,jsonb_build_object('kind','assign','base',0,'reviewerId',sst));
  IF v->>'status' IS DISTINCT FROM 'ready' THEN RAISE EXCEPTION 'designação'; END IF;
  v:=public.q1_technical_review(org,cycle,rh,jsonb_build_object('kind','submit','preparationRevision',1,'reviewerId',sst));
  IF v->>'status' IS DISTINCT FROM 'ready' THEN RAISE EXCEPTION 'encaminhamento'; END IF;
  v:=public.q1_technical_review(org,cycle,sst,'{"kind":"read"}');
  IF v->>'submitted' IS DISTINCT FROM 'true' OR jsonb_array_length(v->'snapshot') IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'cópia ausente'; END IF;
  v:=public.q1_technical_review(org,cycle,operator_id,jsonb_build_object('kind','assign','base',2,'reviewerId',null));
  IF v->>'status' IS DISTINCT FROM 'ready' THEN RAISE EXCEPTION 'revogação'; END IF;
  v:=public.q1_technical_review(org,cycle,sst,'{"kind":"read"}');
  IF v->>'status' IS DISTINCT FROM 'forbidden' OR v ? 'snapshot' THEN RAISE EXCEPTION 'leitura indevida'; END IF;
  v:=public.q1_technical_review(org,cycle,sst,'{"kind":"respond","preparationRevision":1,"decision":"review_recorded","rationale":"Teste de revogação"}');
  IF v->>'status' IS DISTINCT FROM 'forbidden' THEN RAISE EXCEPTION 'escrita indevida'; END IF;
  RAISE NOTICE 'PROVEN: Q1 SST read + revoke + read/write denied';
END
$test$;
ROLLBACK;
