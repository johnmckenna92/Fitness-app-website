-- ==============================================================================
-- Storage Setup & RLS Policies for 'brand-assets'
-- MacroStack Platform Standard
-- ==============================================================================

-- 1. Configure the 'brand-assets' bucket with hard 2MB limit and image-only MIME constraints
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'brand-assets',
  'brand-assets',
  true,
  2097152, -- 2MB maximum file size (in bytes)
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 2. Ensure Row Level Security is active on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. SELECT / Read: Everyone (public) can read assets from the brand-assets bucket
DROP POLICY IF EXISTS "Public Read Access for Brand Assets" ON storage.objects;
CREATE POLICY "Public Read Access for Brand Assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'brand-assets');

-- 4. INSERT: Authenticated users can upload their own logo into their individual user folder
DROP POLICY IF EXISTS "Trainers Can Upload Their Own Brand Assets" ON storage.objects;
CREATE POLICY "Trainers Can Upload Their Own Brand Assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'brand-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 5. UPDATE: Authenticated users can overwrite/upsert logos inside their own user folder
DROP POLICY IF EXISTS "Trainers Can Update Their Own Brand Assets" ON storage.objects;
CREATE POLICY "Trainers Can Update Their Own Brand Assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'brand-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'brand-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 6. DELETE: Authenticated users can delete logos from their own user folder
DROP POLICY IF EXISTS "Trainers Can Delete Their Own Brand Assets" ON storage.objects;
CREATE POLICY "Trainers Can Delete Their Own Brand Assets"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'brand-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
