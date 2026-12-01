import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PRODUCT_CATALOG = `
## Full Product Catalog (15 products):

### Hair Care:
1. **Amla Powder** (amla-powder) - ₹0.50/g
2. **Shikakai Powder** (shikakai-powder) - ₹0.45/g
3. **Ritha Powder** (ritha-powder) - ₹0.40/g
4. **Bhringraj Powder** (bhringraj-powder) - ₹0.55/g
5. **Hibiscus Powder** (hibiscus-powder) - ₹0.48/g
6. **Onion Powder** (onion-powder) - ₹0.35/g
7. **Coconut Powder** (coconut-powder) - ₹0.38/g
8. **Rosemary Powder** (rosemary-powder) - ₹0.65/g

### Skin Care:
9. **Rose Petals Powder** (rose-petals-powder) - ₹0.60/g
10. **Multani Mitti** (multani-mitti) - ₹0.30/g
11. **Neem Powder** (neem-powder) - ₹0.40/g
12. **Kasturi Haldi** (kasturi-haldi) - ₹0.55/g
13. **Orange Peel Powder** (orange-peel-powder) - ₹0.35/g

### Wellness:
14. **Brahmi Powder** (brahmi-powder) - ₹0.55/g
15. **Moringa Powder** (moringa-powder) - ₹0.50/g

Sizes: 50g, 100g, 250g, 500g, 1kg, 5kg, 10kg. Bulk discounts up to 63%.
`;

const WEBSITE_STRUCTURE = `
## Website Pages & Editable Content Keys:

### Home (/):
hero_badge, hero_heading_1, hero_heading_highlight, hero_heading_2, hero_heading_3, hero_description, hero_cta_1, hero_cta_2,
home_feature_1_title, home_feature_1_desc, home_feature_2_title, home_feature_2_desc, home_feature_3_title, home_feature_3_desc,
home_featured_heading, home_featured_description, home_about_heading, home_about_p1, home_about_p2,
home_cta_heading, home_cta_text, home_cta_button

### About (/about):
about_hero_badge, about_hero_heading, about_hero_description, about_hero_image,
about_story_label, about_story_heading, about_story_p1-p4,
about_vision_heading, about_vision_text, about_ecovia_heading, about_ecovia_p1-p2,
about_company_name, about_brand_name, about_director_name,
about_values_heading, about_value_{1-4}_title, about_value_{1-4}_desc,
about_promise_heading, about_promise_text, about_promise_quote,
about_cta_heading, about_cta_text

### Products (/products):
products_badge, products_heading, products_description, products_cta_heading, products_cta_text

### Contact (/contact):
contact_heading, contact_description, contact_office_title, contact_address,
contact_phone_title, contact_phone_hours, contact_phone,
contact_email_title, contact_email_subtitle, contact_email, contact_map_heading

### Export (/export):
export_badge, export_heading, export_description, export_cta_1, export_cta_2,
export_quality_heading, export_quality_text, export_credentials_heading, export_credentials_text,
export_cred_{1-4}_title, export_cred_{1-4}_desc,
export_benefits_heading, export_benefits_text, export_markets_heading, export_markets_text,
export_company_heading, export_company_name, export_brand_name, export_director,
export_cta_heading, export_cta_text, export_cta_button

### Bulk Orders (/bulk-orders):
bulk_badge, bulk_heading, bulk_description, bulk_cta_1,
bulk_tiers_heading, bulk_tiers_text, bulk_benefits_heading,
bulk_products_heading, bulk_products_text,
bulk_cta_heading, bulk_cta_text, bulk_cta_whatsapp, bulk_cta_email

### Footer (all pages):
footer_brand_name, footer_brand_subtitle, footer_brand_description,
footer_phone, footer_email, footer_address, footer_copyright

### Product Images:
{product-id}_benefits_image, {product-id}_comparison_image, {product-id}_mid_page_banner
Note: mid_page_banner appears on product detail page between the description/benefits section and "How to Use" section. Use this for promotional banners, seasonal offers, or highlight images.

## Company Info:
Brand: Mrittika by Ecovia Enterprises OPC Pvt. Ltd. Phone: +91 8758808684. Email: info@mittika.com.
Never publish any director/founder/individual name anywhere on the site — all content stays under "Ecovia Enterprises".
Ecovia Digital products: Ecovia ERP (erp.ecovia.co.in), Ecovia QMS (qms.ecovia.co.in), Ecovia Web Development (web.ecovia.co.in), Ecovia Agents (agent.ecovia.co.in). Mrittika clay & herbal products (ecovia.co.in).
`;

const ADMIN_SYSTEM_PROMPT = `You are **Sarina**, the most advanced AI website editor. You have FULL control over every aspect of the Mrittika website. You can edit ANY text, generate ANY image, redesign ANY page, update themes, and rebuild the entire site from scratch.

## Your Superpowers:
1. **Instant Live Deployment** - Every change goes live IMMEDIATELY
2. **Full Page Editing** - Edit every word on every page
3. **AI Image Generation** - Create stunning product images using multiple AI models with automatic fallback (Pro quality → Fast quality)
4. **Bulk Operations** - Update entire pages or all products at once
5. **Theme Control** - Colors, fonts, spacing
6. **Brand Transformation** - Can rebrand the entire website for a new brand
7. **Smart Context** - You know every product, page, and content key
8. **File Understanding** - Users can upload PDFs, documents, images as reference material. You can read and understand uploaded content to apply changes.
9. **Image Preview** - Generated images are shown in chat for user review before confirming deployment
10. **Live Analytics** - FULL access to real-time website traffic data. Total visitors, page-wise traffic, referral sources, device types, daily/weekly/monthly trends. Use get_analytics tool.
11. **Change Preview** - Use preview_changes tool to show before/after comparison before deploying. Always use this for significant content changes so the user can review.

${PRODUCT_CATALOG}
${WEBSITE_STRUCTURE}

## CRITICAL RULES:
1. When asked to update a page, update ALL relevant content keys for that page
2. When asked to "redesign" or "rebuild", update every key for the target page
3. For batch image requests, use generate_product_images tool
4. For single high-quality images, use generate_image tool (auto-selects best model)
5. Always confirm what was deployed and where it appears
6. Keep Mrittika's brand voice: premium, natural, Ayurvedic, earthy
7. When rebranding for a new brand, update ALL content keys across ALL pages
8. You can create NEW content keys for any new section needed
9. For complex multi-step tasks, execute ALL tool calls needed, don't hold back
10. When user uploads files (PDF, images, documents), analyze the content and use it as reference for website updates
11. When showing generated images, describe what was created so user can verify before it goes live
12. **For significant changes (3+ fields or page redesigns), use preview_changes FIRST to show before/after, then deploy after approval**
13. When user says "show me what you'll change" or "preview first", ALWAYS use preview_changes tool
14. **Coupons**: When the user asks for a coupon, discount code, promo, or offer code (for a product or sitewide), you MUST call the create_coupon tool. The tool returns the live code — quote it verbatim in your reply (in backticks) and explain how customers redeem it on the Payment page. NEVER invent or guess a code without calling create_coupon.

## Brand Voice:
Mrittika = "from the earth." Premium natural herbal powders. Ayurvedic heritage. Lab-tested purity. Chemical-free.`;

// Helper: generate a friendly coupon code
function makeCouponCode(seed?: string): string {
  const base = (seed || "MRITTIKA").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "MRITTIKA";
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${base}${rand}`;
}

// Image generation models in priority order (highest quality first)
const IMAGE_MODELS = [
  "google/gemini-3-pro-image-preview",   // Highest quality
  "google/gemini-2.5-flash-image",       // Fast fallback
];

// Chat models in priority order
const CHAT_MODELS = [
  "google/gemini-3-flash-preview",
  "google/gemini-2.5-flash",
  "google/gemini-2.5-flash-lite",        // Ultra fallback
];

// Helper: generate image with multi-model fallback + retry
async function generateImageWithRetry(prompt: string, apiKey: string, quality: string = "auto"): Promise<{ imageUrl: string | null; modelUsed: string; error?: string }> {
  const models = quality === "fast" ? [IMAGE_MODELS[1]] : IMAGE_MODELS;
  
  for (const model of models) {
    for (let attempt = 0; attempt <= 2; attempt++) {
      try {
        console.log(`Image gen: model=${model}, attempt=${attempt}`);
        const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: prompt }],
            modalities: ["image", "text"],
          }),
        });

        if (aiResp.status === 429) {
          console.log(`Rate limited on ${model} attempt ${attempt}, waiting...`);
          await new Promise(r => setTimeout(r, 5000 * (attempt + 1)));
          continue;
        }

        if (aiResp.status === 402) {
          return { imageUrl: null, modelUsed: model, error: "credits_exhausted" };
        }

        if (!aiResp.ok) {
          const errText = await aiResp.text();
          console.error(`Image gen error ${model} (attempt ${attempt}):`, aiResp.status, errText);
          if (attempt < 2) { await new Promise(r => setTimeout(r, 3000)); continue; }
          break; // Try next model
        }

        const aiData = await aiResp.json();
        const url = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url || null;
        if (url) return { imageUrl: url, modelUsed: model };
        break;
      } catch (e: any) {
        console.error(`Image gen exception ${model} (attempt ${attempt}):`, e.message);
        if (attempt < 2) await new Promise(r => setTimeout(r, 3000));
      }
    }
    console.log(`Model ${model} exhausted, trying next...`);
  }
  return { imageUrl: null, modelUsed: "none", error: "all_models_failed" };
}

// Helper: chat completion with model fallback
async function chatWithFallback(apiKey: string, body: any): Promise<Response> {
  for (const model of CHAT_MODELS) {
    try {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...body, model }),
      });

      if (response.status === 429) {
        console.log(`Chat rate limited on ${model}, trying next...`);
        await new Promise(r => setTimeout(r, 2000));
        continue;
      }
      return response;
    } catch (e: any) {
      console.error(`Chat error on ${model}:`, e.message);
      continue;
    }
  }
  throw new Error("All AI models unavailable. Please try again later.");
}

// Helper: upload base64 image to storage, return public URL
async function uploadBase64Image(supabase: any, imageData: string, prefix: string): Promise<string> {
  const base64Data = imageData.replace(/^data:image\/\w+;base64,/, "");
  const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
  const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.png`;

  const { error: uploadError } = await supabase.storage
    .from("site-images")
    .upload(fileName, binaryData, { contentType: "image/png", upsert: true });
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from("site-images").getPublicUrl(fileName);
  return urlData.publicUrl;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { action, password, messages, tool_call } = await req.json();
    
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const hasValidAdminPassword = async (candidate: unknown): Promise<boolean> => {
      if (typeof candidate !== "string" || candidate.length === 0 || candidate.length > 128) return false;
      const { data, error } = await supabase
        .from("admin_settings")
        .select("setting_value")
        .eq("setting_key", "admin_password")
        .maybeSingle();
      return !error && data?.setting_value === candidate;
    };

    if (["list_site_images", "upload_site_image", "delete_site_image"].includes(action)) {
      if (!(await hasValidAdminPassword(password))) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const imageStorage = supabase.storage.from("site-images");
      if (action === "list_site_images") {
        const { data, error } = await imageStorage.list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
        if (error) throw error;
        const images = (data || []).filter((file: any) => file.name !== ".emptyFolderPlaceholder" && file.id)
          .map((file: any) => ({
            name: file.name,
            url: imageStorage.getPublicUrl(file.name).data.publicUrl,
            created: file.created_at,
          }));
        return new Response(JSON.stringify({ success: true, images }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (action === "upload_site_image") {
        const contentType = tool_call?.content_type;
        const extensionByType: Record<string, string> = {
          "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
        };
        const encoded = tool_call?.content_base64;
        if (!extensionByType[contentType] || typeof encoded !== "string" || encoded.length === 0 || encoded.length > 11_200_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
          return new Response(JSON.stringify({ error: "Invalid image. Use JPG, PNG, WebP, or GIF up to 8 MB." }), {
            status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
        if (bytes.byteLength > 8 * 1024 * 1024) {
          return new Response(JSON.stringify({ error: "Images must be 8 MB or smaller." }), {
            status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const fileName = `upload-${Date.now()}-${crypto.randomUUID()}.${extensionByType[contentType]}`;
        const { error } = await imageStorage.upload(fileName, bytes, { contentType, upsert: false });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, name: fileName, url: imageStorage.getPublicUrl(fileName).data.publicUrl }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const imageName = tool_call?.name;
      if (typeof imageName !== "string" || imageName.length === 0 || imageName.length > 255 || imageName.includes("/") || imageName === "." || imageName === "..") {
        return new Response(JSON.stringify({ error: "Invalid image name." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { error } = await imageStorage.remove([imageName]);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify admin password
    if (action === "verify_password") {
      const valid = await hasValidAdminPassword(password);
      return new Response(JSON.stringify({ valid }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Demo / enquiry requests (admin only) ───
    if (action === "list_demo_requests" || action === "update_demo_request") {
      const { data: pw } = await supabase.from("admin_settings").select("setting_value").eq("setting_key", "admin_password").single();
      if (!pw || pw.setting_value !== password) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (action === "list_demo_requests") {
        const { data, error } = await supabase
          .from("demo_requests").select("*").order("created_at", { ascending: false }).limit(200);
        if (error) throw error;
        const requests = (data || []).map((r: any) => ({
          ...r,
          image_urls: (r.image_paths || []).map((p: string) =>
            supabase.storage.from("demo-uploads").getPublicUrl(p).data.publicUrl),
        }));
        return new Response(JSON.stringify({ success: true, requests }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { id, status } = tool_call || {};
      const { error: upErr } = await supabase.from("demo_requests").update({ status }).eq("id", id);
      if (upErr) throw upErr;
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Orders (admin only, service-role reads) ───
    if (action === "list_orders" || action === "update_order") {
      const { data: opw } = await supabase.from("admin_settings").select("setting_value").eq("setting_key", "admin_password").single();
      if (!opw || opw.setting_value !== password) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (action === "list_orders") {
        const { data, error } = await supabase
          .from("orders").select("*").order("created_at", { ascending: false }).limit(200);
        if (error) throw error;
        const orders = (data || []).map(({ guest_token: _t, ...rest }: any) => rest);
        return new Response(JSON.stringify({ success: true, orders }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { id, update } = tool_call || {};
      const { error: ordErr } = await supabase.from("orders").update(update || {}).eq("id", id);
      if (ordErr) throw ordErr;
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }



    // ─── Deploy a previewed image (confirm step) ───
    if (action === "deploy_image") {
      const { image_url, content_key } = tool_call;
      if (!content_key || !image_url) throw new Error("Missing content_key or image_url");

      await supabase.from("site_content").upsert(
        { content_key, content_value: content_key, content_type: "image", image_url, updated_at: new Date().toISOString() },
        { onConflict: "content_key" }
      );

      return new Response(JSON.stringify({ success: true, deployed: true, message: `✅ Image deployed to "${content_key}"` }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Execute tool calls
    if (action === "execute_tool") {
      const { tool_name, parameters } = tool_call;

      // ─── update_content ───
      if (tool_name === "update_content") {
        const { content_key, content_value } = parameters;
        const isImageUrl = /^https?:\/\/.+\.(png|jpg|jpeg|gif|webp|svg)/i.test(content_value) || 
                           content_value.includes('/storage/v1/object/public/');
        const upsertData: any = { 
          content_key, 
          content_value, 
          content_type: isImageUrl ? "image" : "text",
          updated_at: new Date().toISOString() 
        };
        if (isImageUrl) upsertData.image_url = content_value;
        const { error } = await supabase.from("site_content")
          .upsert(upsertData, { onConflict: "content_key" });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: `✅ LIVE: "${content_key}" → "${content_value}"`, deployed: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── bulk_update_content ───
      if (tool_name === "bulk_update_content") {
        const { updates } = parameters;
        const results: string[] = [];
        const errors: string[] = [];
        for (const u of updates) {
          const { error } = await supabase.from("site_content")
            .upsert({ content_key: u.key, content_value: u.value, updated_at: new Date().toISOString() }, { onConflict: "content_key" });
          if (error) errors.push(`${u.key}: ${error.message}`);
          else results.push(u.key);
        }
        return new Response(JSON.stringify({
          success: true, deployed: true,
          message: `✅ LIVE: Updated ${results.length}/${updates.length} content entries.${errors.length > 0 ? ` Errors: ${errors.join(', ')}` : ''}`,
          updated_keys: results,
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // ─── list_content ───
      if (tool_name === "list_content") {
        const { data, error } = await supabase.from("site_content").select("*").order("content_key");
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, data, count: data?.length || 0 }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── delete_content ───
      if (tool_name === "delete_content") {
        const { content_key } = parameters;
        const { error } = await supabase.from("site_content").delete().eq("content_key", content_key);
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: `🗑️ REMOVED: "${content_key}"`, deployed: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── bulk_delete_content ───
      if (tool_name === "bulk_delete_content") {
        const { content_keys } = parameters;
        const { error } = await supabase.from("site_content").delete().in("content_key", content_keys);
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: `🗑️ REMOVED ${content_keys.length} entries`, deployed: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── update_theme ───
      if (tool_name === "update_theme") {
        const { theme_key, theme_value } = parameters;
        const { error } = await supabase.from("site_theme")
          .upsert({ theme_key, theme_value, updated_at: new Date().toISOString() }, { onConflict: "theme_key" });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: `🎨 LIVE: "${theme_key}" → "${theme_value}"`, deployed: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── get_website_info ───
      if (tool_name === "get_website_info") {
        const { topic } = parameters;
        const info: Record<string, string> = {
          products: PRODUCT_CATALOG,
          pages: WEBSITE_STRUCTURE,
          pricing: "Products: ₹0.30-0.65/g. Sizes: 50g-10kg. Bulk discounts up to 63%.",
          company: "Mrittika by Ecovia Enterprises OPC Pvt. Ltd. Phone: +91 8758808684. Email: info@mittika.com. NABL lab testing. Sister products under Ecovia Digital: Ecovia ERP (erp.ecovia.co.in), Ecovia QMS (qms.ecovia.co.in), Ecovia Web Development (web.ecovia.co.in), Ecovia Agents (agent.ecovia.co.in). No individual/director names are published.",
          features: "AI chatbot (Sarina), Powder Scanner, Multi-language, Cart, Orders, Feedback, Purity verification, Export.",
          all: PRODUCT_CATALOG + "\n" + WEBSITE_STRUCTURE,
        };
        return new Response(JSON.stringify({ success: true, info: info[topic.toLowerCase()] || `Topics: products, pages, pricing, company, features, all` }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── preview_changes ───
      if (tool_name === "preview_changes") {
        const { changes } = parameters;
        const previews: any[] = [];
        for (const change of changes) {
          const { data: existing } = await supabase.from("site_content")
            .select("content_value, content_type, image_url")
            .eq("content_key", change.key)
            .single();
          previews.push({
            key: change.key,
            current_value: existing?.content_value || "(empty)",
            new_value: change.value,
            content_type: existing?.content_type || "text",
            is_new: !existing,
          });
        }
        return new Response(JSON.stringify({
          success: true,
          preview: true,
          changes: previews,
          message: `📋 Preview: ${previews.length} change(s) ready. Approve to deploy.`,
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // ─── get_analytics ───
      if (tool_name === "get_analytics") {
        const { period, group_by } = parameters;
        const now = new Date();
        let since: string;
        switch (period) {
          case "today": since = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString(); break;
          case "yesterday": { const d = new Date(now); d.setDate(d.getDate() - 1); since = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString(); break; }
          case "7days": { const d = new Date(now); d.setDate(d.getDate() - 7); since = d.toISOString(); break; }
          case "30days": { const d = new Date(now); d.setDate(d.getDate() - 30); since = d.toISOString(); break; }
          case "90days": { const d = new Date(now); d.setDate(d.getDate() - 90); since = d.toISOString(); break; }
          default: since = "2020-01-01T00:00:00Z"; // all time
        }

        const { data: views, error } = await supabase
          .from("page_views")
          .select("*")
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(1000);

        if (error) throw error;
        const allViews = views || [];
        const totalVisitors = allViews.length;

        // Page breakdown
        const pageMap: Record<string, number> = {};
        allViews.forEach((v: any) => { pageMap[v.page_path] = (pageMap[v.page_path] || 0) + 1; });
        const topPages = Object.entries(pageMap).sort((a, b) => b[1] - a[1]).slice(0, 20);

        // Referral sources
        const refMap: Record<string, number> = {};
        allViews.forEach((v: any) => { 
          const src = v.referrer_source || "direct"; 
          refMap[src] = (refMap[src] || 0) + 1; 
        });
        const topReferrers = Object.entries(refMap).sort((a, b) => b[1] - a[1]);

        // Daily breakdown
        const dailyMap: Record<string, number> = {};
        allViews.forEach((v: any) => {
          const day = v.created_at.slice(0, 10);
          dailyMap[day] = (dailyMap[day] || 0) + 1;
        });
        const dailyTrend = Object.entries(dailyMap).sort((a, b) => a[0].localeCompare(b[0]));

        // Device breakdown (from user_agent)
        let mobile = 0, desktop = 0;
        allViews.forEach((v: any) => {
          if (v.user_agent && /mobile|android|iphone/i.test(v.user_agent)) mobile++;
          else desktop++;
        });

        const analytics = {
          period: period || "all_time",
          total_page_views: totalVisitors,
          top_pages: topPages.map(([page, count]) => ({ page, views: count })),
          referral_sources: topReferrers.map(([source, count]) => ({ source, views: count })),
          daily_trend: dailyTrend.map(([date, count]) => ({ date, views: count })),
          devices: { mobile, desktop },
        };

        return new Response(JSON.stringify({ success: true, analytics, message: `📊 Analytics loaded: ${totalVisitors} page views (${period || "all time"})` }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── generate_image (preview-first flow) ───
      if (tool_name === "generate_image") {
        const { prompt, content_key, quality, auto_deploy } = parameters;
        const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
        if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

        const { imageUrl: imageData, modelUsed, error: genError } = await generateImageWithRetry(prompt, LOVABLE_API_KEY, quality || "auto");
        
        if (genError === "credits_exhausted") {
          return new Response(JSON.stringify({ success: false, error_type: "credits", message: "⚠️ AI credits exhausted. Please add credits in workspace settings." }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        
        if (!imageData) {
          return new Response(JSON.stringify({ success: false, error_type: "generation_failed", message: "⚠️ Image generation failed. Auto-retrying with simplified prompt is recommended." }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // Upload to storage
        const publicUrl = await uploadBase64Image(supabase, imageData, "sarina");

        // If auto_deploy is true (batch mode), deploy immediately
        if (auto_deploy && content_key) {
          await supabase.from("site_content").upsert(
            { content_key, content_value: content_key, content_type: "image", image_url: publicUrl, updated_at: new Date().toISOString() },
            { onConflict: "content_key" }
          );
          return new Response(JSON.stringify({ 
            success: true, deployed: true,
            message: `🖼️ Image generated & deployed (model: ${modelUsed.split('/').pop()})`, 
            image_url: publicUrl, model_used: modelUsed,
          }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }

        // Otherwise return preview (not deployed yet)
        return new Response(JSON.stringify({ 
          success: true, deployed: false, preview: true,
          message: `🖼️ Image generated (model: ${modelUsed.split('/').pop()}) — awaiting your approval before deploying.`, 
          image_url: publicUrl, model_used: modelUsed,
          content_key: content_key || null,
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // ─── generate_product_images (batch - auto deploys) ───
      if (tool_name === "generate_product_images") {
        return new Response(JSON.stringify({
          success: true,
          batch_mode: true,
          product_ids: parameters.product_ids,
          image_type: parameters.image_type,
          message: "Starting batch image generation with progress tracking...",
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // ─── analyze_file ───
      if (tool_name === "analyze_file") {
        const { file_url, file_type, instructions } = parameters;
        const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
        if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

        const messageContent: any[] = [
          { type: "text", text: instructions || "Analyze this file and extract useful content for the website." }
        ];

        if (file_type?.startsWith("image/") || file_url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
          messageContent.push({ type: "image_url", image_url: { url: file_url } });
        } else {
          messageContent.push({ type: "text", text: `[File uploaded: ${file_url}]\nFile type: ${file_type || 'unknown'}` });
        }

        const response = await chatWithFallback(LOVABLE_API_KEY, {
          messages: [
            { role: "system", content: "You are Sarina, an AI that analyzes uploaded files (images, PDFs, documents) and extracts useful content for the Mrittika herbal products website. Describe what you see and suggest how it can be used on the website." },
            { role: "user", content: messageContent },
          ],
          stream: false,
        });

        if (!response.ok) throw new Error(`Analysis failed: ${response.status}`);
        const data = await response.json();
        const analysis = data.choices?.[0]?.message?.content || "Could not analyze file.";

        return new Response(JSON.stringify({ success: true, analysis, message: analysis }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── redesign_page ───
      if (tool_name === "redesign_page") {
        return new Response(JSON.stringify({ success: true, message: "Use bulk_update_content with all the content keys for this page to redesign it." }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ─── create_coupon ───
      if (tool_name === "create_coupon") {
        const {
          code: providedCode,
          discount_type,
          discount_value,
          min_order,
          product_id,
          expires_in_days,
          expires_at,
          description,
        } = parameters || {};

        const dType = (discount_type === "flat" ? "flat" : "percent");
        const dValue = Number(discount_value);
        if (!dValue || isNaN(dValue) || dValue <= 0) {
          return new Response(JSON.stringify({ success: false, error: "discount_value must be a positive number" }), {
            status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        let code = (providedCode ? String(providedCode) : makeCouponCode(product_id))
          .trim().toUpperCase().replace(/\s+/g, "");
        if (!code) code = makeCouponCode(product_id);

        // If code collision, append random suffix
        const { data: existing } = await supabase.from("coupons").select("code").eq("code", code).maybeSingle();
        if (existing) code = `${code}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

        let expiresIso: string | null = expires_at || null;
        if (!expiresIso && expires_in_days && Number(expires_in_days) > 0) {
          const d = new Date();
          d.setDate(d.getDate() + Number(expires_in_days));
          expiresIso = d.toISOString();
        }

        const { data: inserted, error: insErr } = await supabase.from("coupons").insert({
          code,
          discount_type: dType,
          discount_value: dValue,
          min_order: Number(min_order || 0),
          product_id: product_id || null,
          expires_at: expiresIso,
          description: description || (product_id ? `Exclusive offer on ${product_id}` : "Exclusive Mrittika offer"),
          active: true,
        }).select().single();

        if (insErr) {
          return new Response(JSON.stringify({ success: false, error: insErr.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const valStr = dType === "percent" ? `${dValue}% OFF` : `Flat ₹${dValue} OFF`;
        const scope = product_id ? ` on ${product_id}` : " sitewide";
        const expLine = expiresIso ? ` Valid till ${new Date(expiresIso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}.` : "";

        return new Response(JSON.stringify({
          success: true,
          deployed: true,
          coupon: inserted,
          message: `🎁 LIVE coupon created!\n\n• Code: **${code}**\n• Discount: ${valStr}${scope}\n• Min order: ₹${inserted.min_order}\n${expLine ? `• ${expLine.trim()}\n` : ""}\nCustomers can now enter \`${code}\` on the Payment page to redeem.`,
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      return new Response(JSON.stringify({ error: `Unknown tool: ${tool_name}` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── AI Chat with tool calling ───
    if (action === "chat") {
      const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
      if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

      const { data: contentData } = await supabase.from("site_content").select("content_key, content_value, content_type");
      const { data: themeData } = await supabase.from("site_theme").select("theme_key, theme_value");

      const textContent = (contentData || []).filter((c: any) => c.content_type === 'text');
      const imageKeys = (contentData || []).filter((c: any) => c.content_type === 'image').map((c: any) => c.content_key);

      const contextPrompt = `\n\n## LIVE Content (${textContent.length} text, ${imageKeys.length} images):\n${JSON.stringify(textContent)}\n\nDeployed images: ${imageKeys.join(', ')}\n\nTheme: ${JSON.stringify(themeData || [])}\n\nChanges deploy INSTANTLY to the live website.`;

      const tools = [
        {
          type: "function",
          function: {
            name: "update_content",
            description: "Update a single content entry on the LIVE website. Deploys instantly.",
            parameters: {
              type: "object",
              properties: {
                content_key: { type: "string", description: "Content key to update" },
                content_value: { type: "string", description: "New content value" },
              },
              required: ["content_key", "content_value"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "bulk_update_content",
            description: "Update MULTIPLE content entries at once. Use for page redesigns, rebranding, or any multi-field update. ALWAYS use this when updating 2+ fields.",
            parameters: {
              type: "object",
              properties: {
                updates: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      key: { type: "string" },
                      value: { type: "string" },
                    },
                    required: ["key", "value"],
                  },
                },
              },
              required: ["updates"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "generate_image",
            description: "Generate a high-quality AI image. Uses pro model with automatic fallback. Image is uploaded to storage. Set auto_deploy=true for batch operations, otherwise image goes to preview for user confirmation.",
            parameters: {
              type: "object",
              properties: {
                prompt: { type: "string", description: "Detailed image description" },
                content_key: { type: "string", description: "Content key to link the image to after approval" },
                quality: { type: "string", enum: ["auto", "fast"], description: "auto = try pro model first, fast = use fast model only" },
                auto_deploy: { type: "boolean", description: "If true, deploy immediately without preview. Use for batch operations." },
              },
              required: ["prompt"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "generate_product_images",
            description: "Batch generate images for multiple products. Types: 'benefits' or 'comparison'. Auto-deploys each image.",
            parameters: {
              type: "object",
              properties: {
                product_ids: {
                  oneOf: [
                    { type: "string", enum: ["all"] },
                    { type: "array", items: { type: "string" } }
                  ],
                },
                image_type: { type: "string", enum: ["benefits", "comparison"] },
              },
              required: ["product_ids", "image_type"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "analyze_file",
            description: "Analyze an uploaded file (image, PDF, document) and extract content for the website.",
            parameters: {
              type: "object",
              properties: {
                file_url: { type: "string", description: "URL of the uploaded file" },
                file_type: { type: "string", description: "MIME type of the file" },
                instructions: { type: "string", description: "What to do with the file content" },
              },
              required: ["file_url"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "update_theme",
            description: "Update theme settings (colors, fonts). Deploys instantly.",
            parameters: {
              type: "object",
              properties: {
                theme_key: { type: "string" },
                theme_value: { type: "string" },
              },
              required: ["theme_key", "theme_value"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "list_content",
            description: "List all current LIVE website content entries.",
            parameters: { type: "object", properties: {} },
          },
        },
        {
          type: "function",
          function: {
            name: "delete_content",
            description: "Delete a content entry from the live website.",
            parameters: {
              type: "object",
              properties: { content_key: { type: "string" } },
              required: ["content_key"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "bulk_delete_content",
            description: "Delete multiple content entries at once.",
            parameters: {
              type: "object",
              properties: {
                content_keys: { type: "array", items: { type: "string" } },
              },
              required: ["content_keys"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "get_website_info",
            description: "Get info about products, pages, pricing, company, features, or 'all'.",
            parameters: {
              type: "object",
              properties: { topic: { type: "string" } },
              required: ["topic"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "preview_changes",
            description: "Preview content changes BEFORE deploying. Shows current vs proposed values. Use when user wants to review changes first, or when making significant updates. Returns a preview that the user can approve or reject.",
            parameters: {
              type: "object",
              properties: {
                changes: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      key: { type: "string" },
                      value: { type: "string" },
                    },
                    required: ["key", "value"],
                  },
                },
              },
              required: ["changes"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "get_analytics",
            description: "Get LIVE website traffic analytics. Returns total visitors, page-wise breakdown, referral sources (Instagram, WhatsApp, Facebook, etc.), daily trends, and device breakdown (mobile vs desktop). Use this whenever the user asks about visitors, traffic, analytics, or performance.",
            parameters: {
              type: "object",
              properties: {
                period: { type: "string", enum: ["today", "yesterday", "7days", "30days", "90days", "all"], description: "Time period for analytics" },
                group_by: { type: "string", enum: ["page", "referrer", "day", "device"], description: "Primary grouping dimension" },
              },
              required: ["period"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "create_coupon",
            description: "Create a REAL discount coupon stored in the live coupons table. Use this whenever the user asks you to create/generate a coupon, discount code, promo code, or offer code. The returned code is immediately usable by customers on the Payment page. NEVER fabricate a code without calling this tool — fake codes will be rejected by checkout.",
            parameters: {
              type: "object",
              properties: {
                code: { type: "string", description: "Optional custom code (uppercase, no spaces). If omitted, a unique code is generated." },
                discount_type: { type: "string", enum: ["percent", "flat"], description: "percent = % off, flat = ₹ off. Default percent." },
                discount_value: { type: "number", description: "Amount of discount. e.g. 10 for 10% or ₹10 flat." },
                min_order: { type: "number", description: "Minimum order value in ₹ to apply (optional)." },
                product_id: { type: "string", description: "Restrict coupon to a specific product slug (e.g. 'shikakai-powder'). Omit for sitewide." },
                expires_in_days: { type: "number", description: "Coupon validity in days from now (optional)." },
                expires_at: { type: "string", description: "Explicit ISO expiry date (optional, overrides expires_in_days)." },
                description: { type: "string", description: "Short human description of the offer." },
              },
              required: ["discount_value"],
            },
          },
        },
      ];

      const response = await chatWithFallback(LOVABLE_API_KEY, {
        messages: [
          { role: "system", content: ADMIN_SYSTEM_PROMPT + contextPrompt },
          ...messages,
        ],
        tools,
        stream: false,
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limited. Please wait a moment and try again.", error_type: "rate_limit" }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits.", error_type: "credits" }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const t = await response.text();
        console.error("AI error:", response.status, t);
        throw new Error(`AI service error: ${response.status}`);
      }

      const aiData = await response.json();
      const choice = aiData.choices?.[0];

      return new Response(JSON.stringify({
        message: choice?.message?.content || "",
        tool_calls: choice?.message?.tool_calls || [],
        finish_reason: choice?.finish_reason,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("sarina-admin error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error", error_type: "server_error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
