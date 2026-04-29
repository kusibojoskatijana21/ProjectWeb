/*
  # Allow anonymous material uploads

  1. Security Changes
    - Add INSERT policy on `materials` table for anonymous uploads
      - The existing policy requires `auth.uid() = uploaded_by` which blocks unauthenticated users
      - New policy allows inserts when `uploaded_by` is null (anonymous uploads)
    - Add INSERT policy on `forum_posts` table for anonymous posts
      - The existing policy requires `auth.uid() = user_id` which blocks unauthenticated users
      - New policy allows inserts when `user_id` is null (anonymous posts)
    - Add INSERT policy on `forum_replies` table for anonymous replies
      - The existing policy requires `auth.uid() = user_id` which blocks unauthenticated users
      - New policy allows inserts when `user_id` is null (anonymous replies)
    - Add INSERT policy on `material_comments` table for anonymous comments
      - The existing policy requires `auth.uid() = user_id` which blocks unauthenticated users
      - New policy allows inserts when `user_id` is null (anonymous comments)
    - Add INSERT policy on `material_ratings` table for anonymous ratings
      - The existing policy requires `auth.uid() = user_id` which blocks unauthenticated users
      - New policy allows inserts when `user_id` is null (anonymous ratings)

  2. Important Notes
    - These policies only allow anonymous inserts when the user_id/uploaded_by field is null
    - Authenticated users still must match their own user_id
    - This enables the public-facing app to accept submissions without login
*/

-- Anonymous can upload materials when uploaded_by is null
CREATE POLICY "Anonymous users can upload materials"
  ON materials FOR INSERT
  TO anon
  WITH CHECK (uploaded_by IS NULL);

-- Anonymous can create forum posts when user_id is null
CREATE POLICY "Anonymous users can create forum posts"
  ON forum_posts FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Anonymous can reply to forum posts when user_id is null
CREATE POLICY "Anonymous users can reply to forum posts"
  ON forum_replies FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Anonymous can comment on materials when user_id is null
CREATE POLICY "Anonymous users can comment on materials"
  ON material_comments FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Anonymous can rate materials when user_id is null
CREATE POLICY "Anonymous users can rate materials"
  ON material_ratings FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);
