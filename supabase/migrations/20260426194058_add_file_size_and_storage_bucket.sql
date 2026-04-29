/*
  # Add file_size column and create storage bucket

  1. Changes
    - Add `file_size` column to `materials` table (bigint, default 0)
    - Create storage bucket `materials` (public = true)
    - Add storage policies for public read and authenticated upload/delete

  2. Security
    - Public read access for files in the materials bucket
    - Authenticated users can upload and delete files
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'materials' AND column_name = 'file_size'
  ) THEN
    ALTER TABLE materials ADD COLUMN file_size bigint DEFAULT 0;
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('materials', 'materials', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for materials bucket"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'materials');

CREATE POLICY "Authenticated users can upload to materials bucket"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'materials');

CREATE POLICY "Authenticated users can delete from materials bucket"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'materials');
