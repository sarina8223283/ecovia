DROP POLICY IF EXISTS "Allow public deletes from site-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public updates to site-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public uploads to site-images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users manage site-images" ON storage.objects;
DROP POLICY IF EXISTS "Chat attachments upload to site-images" ON storage.objects;
CREATE POLICY "Chat attachments upload to site-images" ON storage.objects
FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'site-images' AND name LIKE 'chat-uploads/%');