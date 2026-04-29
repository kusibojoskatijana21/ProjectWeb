/*
  # Allow anonymous uploads to materials storage bucket

  1. Security Changes
    - Add INSERT policy on `storage.objects` for the `materials` bucket
      - The existing policy only allows authenticated users to upload files
      - New policy allows anonymous (anon role) users to upload files to the materials bucket
    - This is required because the app allows public material uploads without authentication

  2. Important Notes
    - The materials bucket is already public for reads (SELECT)
    - Only the INSERT (upload) permission is being added for anonymous users
    - DELETE is still restricted to authenticated users only
*/

CREATE POLICY "Anonymous users can upload to materials bucket"
  ON storage.objects FOR INSERT
  TO anon
  WITH CHECK (bucket_id = 'materials');
