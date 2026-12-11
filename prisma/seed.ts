import { PrismaClient, GenerationType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding AI Creative Studio database...");

  // 1. Seed AI Providers
  const geminiProvider = await prisma.aIProvider.upsert({
    where: { name: "gemini" },
    update: {},
    create: {
      name: "gemini",
      displayName: "Google Gemini",
      isEnabled: true,
      envKeyName: "GEMINI_API_KEY",
    },
  });

  const imagenProvider = await prisma.aIProvider.upsert({
    where: { name: "imagen" },
    update: {},
    create: {
      name: "imagen",
      displayName: "Google Imagen",
      isEnabled: true,
      envKeyName: "GEMINI_API_KEY",
    },
  });

  const veoProvider = await prisma.aIProvider.upsert({
    where: { name: "veo" },
    update: {},
    create: {
      name: "veo",
      displayName: "Google Veo",
      isEnabled: true,
      envKeyName: "VIDEO_PROVIDER_API_KEY",
    },
  });

  const openaiProvider = await prisma.aIProvider.upsert({
    where: { name: "openai" },
    update: {},
    create: {
      name: "openai",
      displayName: "OpenAI",
      isEnabled: true,
      envKeyName: "OPENAI_API_KEY",
    },
  });

  // 2. Seed AI Models
  const models = [
    {
      providerId: geminiProvider.id,
      modelKey: "gemini-3.5-flash-lite",
      displayName: "Gemini 3.5 Flash-Lite",
      capability: GenerationType.PROMPT_ENHANCE,
      creditCost: 1,
      isDefault: true,
    },
    {
      providerId: geminiProvider.id,
      modelKey: "gemini-3.5-flash-lite-copy",
      displayName: "Gemini 3.5 Flash-Lite (Copywriting)",
      capability: GenerationType.COPYWRITING,
      creditCost: 1,
      isDefault: true,
    },
    {
      providerId: imagenProvider.id,
      modelKey: "imagen-4.0-generate-001",
      displayName: "Imagen 4.0 Studio",
      capability: GenerationType.IMAGE,
      creditCost: 5,
      isDefault: true,
      maxResolution: "2K",
    },
    {
      providerId: imagenProvider.id,
      modelKey: "imagen-4.0-fast-generate-001",
      displayName: "Imagen 4.0 Fast",
      capability: GenerationType.IMAGE,
      creditCost: 3,
      isDefault: false,
      maxResolution: "1K",
    },
    {
      providerId: openaiProvider.id,
      modelKey: "gpt-image-1",
      displayName: "OpenAI GPT Image 1",
      capability: GenerationType.IMAGE,
      creditCost: 6,
      isDefault: false,
      maxResolution: "2K",
    },
    {
      providerId: veoProvider.id,
      modelKey: "veo-3.0-generate-001",
      displayName: "Google Veo 3.0",
      capability: GenerationType.VIDEO,
      creditCost: 25,
      isDefault: true,
      maxResolution: "1080p",
    },
    {
      providerId: veoProvider.id,
      modelKey: "veo-3.0-fast-generate-001",
      displayName: "Google Veo 3.0 Fast",
      capability: GenerationType.VIDEO,
      creditCost: 15,
      isDefault: false,
      maxResolution: "720p",
    },
  ];

  for (const m of models) {
    await prisma.aIModel.upsert({
      where: { modelKey: m.modelKey },
      update: {},
      create: m,
    });
  }

  // 3. Seed Templates across all 10 categories
  const templates = [
    {
      title: "SaaS Product Launch Hero",
      description: "Sleek dark-mode futuristic product launch visual with neon rim lighting.",
      category: "Business Ads",
      toolType: GenerationType.AD,
      aspectRatio: "16:9",
      previewUrl: "/samples/template-business.svg",
      prompt: "Futuristic SaaS hardware device floating on obsidian glass, cyan and violet rim lighting, ultra-clean commercial photography, 8k",
      isTrending: true,
    },
    {
      title: "Luxury Watch Campaign",
      description: "High-contrast macro studio shot for luxury timepiece promotions.",
      category: "Product Promotion",
      toolType: GenerationType.PRODUCT,
      aspectRatio: "4:5",
      previewUrl: "/samples/template-product.svg",
      prompt: "Luxury Swiss chronograph watch resting on dark volcanic stone with dramatic golden rim light, water droplets, macro commercial photography",
      isTrending: true,
    },
    {
      title: "Artisan Bistro Menu Spotlight",
      description: "Warm editorial food photography for restaurant promos and specials.",
      category: "Restaurant Ads",
      toolType: GenerationType.POSTER,
      aspectRatio: "4:5",
      previewUrl: "/samples/template-restaurant.svg",
      prompt: "Artisan wood-fired truffle pasta plated on matte ceramic dish, warm candlelight, shallow depth of field, Michelin editorial food photography",
      isTrending: false,
    },
    {
      title: "Alpine Escape Poster",
      description: "Breathtaking travel poster aesthetic for resorts and tourism agencies.",
      category: "Tourism Posters",
      toolType: GenerationType.POSTER,
      aspectRatio: "9:16",
      previewUrl: "/samples/template-tourism.svg",
      prompt: "Golden hour over snow-capped Swiss Alps with turquoise glacial lake reflection, vibrant travel poster aesthetic, crisp atmospheric depth",
      isTrending: true,
    },
    {
      title: "Creator Carousel Cover",
      description: "High-stopping-power 3D gradient graphic for Instagram & LinkedIn.",
      category: "Social Media Posts",
      toolType: GenerationType.SOCIAL,
      aspectRatio: "1:1",
      previewUrl: "/samples/template-social.svg",
      prompt: "Abstract iridescent 3D glass ribbons floating in deep navy space, glowing indigo and cyan highlights, minimal modern social media background",
      isTrending: true,
    },
    {
      title: "Tech Review Thumbnail",
      description: "High-contrast studio composition built for YouTube CTR.",
      category: "YouTube Thumbnails",
      toolType: GenerationType.IMAGE,
      aspectRatio: "16:9",
      previewUrl: "/samples/template-youtube.svg",
      prompt: "Dramatic studio desk setup with glowing holographic AI interface, neon magenta and cyan backlight, ultra-sharp focal subject",
      isTrending: false,
    },
    {
      title: "Golden Lantern Festival",
      description: "Warm celebratory artwork for seasonal & cultural greetings.",
      category: "Festival Greetings",
      toolType: GenerationType.POSTER,
      aspectRatio: "4:5",
      previewUrl: "/samples/template-festival.svg",
      prompt: "Glowing golden lanterns floating into a twilight indigo sky with delicate bokeh sparks, festive luxury greeting card illustration",
      isTrending: false,
    },
    {
      title: "Electronic Music Summit",
      description: "Bold kinetic concert & conference poster background.",
      category: "Event Posters",
      toolType: GenerationType.POSTER,
      aspectRatio: "4:5",
      previewUrl: "/samples/template-event.svg",
      prompt: "Futuristic concert stage with volumetric cyan and purple laser beams, atmospheric mist, modern festival poster art",
      isTrending: true,
    },
    {
      title: "Editorial Silk Lookbook",
      description: "High-fashion studio portrait lighting for seasonal drops.",
      category: "Fashion Ads",
      toolType: GenerationType.AD,
      aspectRatio: "4:5",
      previewUrl: "/samples/template-fashion.svg",
      prompt: "High-fashion editorial portrait in tailored obsidian trench coat, soft magenta and cool blue studio gel lighting, Vogue magazine aesthetic",
      isTrending: false,
    },
    {
      title: "Modern Villa Twilight",
      description: "Architectural twilight showcase for luxury real estate listings.",
      category: "Real Estate Ads",
      toolType: GenerationType.AD,
      aspectRatio: "16:9",
      previewUrl: "/samples/template-realestate.svg",
      prompt: "Ultra-modern cantilevered glass villa overlooking infinity pool at twilight, warm interior glow, architectural digest photography",
      isTrending: false,
    },
  ];

  const existingTemplates = await prisma.template.count();
  if (existingTemplates === 0) {
    await prisma.template.createMany({ data: templates });
  }

  // 4. Seed Admin Settings
  await prisma.adminSetting.upsert({
    where: { key: "system_config" },
    update: {},
    create: {
      key: "system_config",
      value: {
        defaultSignupCredits: 100,
        maintenanceMode: false,
        allowPublicRegistration: true,
      },
    },
  });

  // 5. Seed default Admin account if none exists
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@aicreativestudio.app";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("AdminStudio123!", 12);
    const admin = await prisma.user.create({
      data: {
        name: "Studio Admin",
        email: adminEmail,
        emailVerified: new Date(),
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        creditWallet: {
          create: {
            balance: 5000,
            lifetimeEarned: 5000,
          },
        },
        subscriptions: {
          create: {
            planName: "Enterprise",
            monthlyCredits: 5000,
            priceUsdCents: 9900,
            status: "ACTIVE",
          },
        },
      },
    });
    const wallet = await prisma.creditWallet.findUnique({ where: { userId: admin.id } });
    if (wallet) {
      await prisma.creditTransaction.create({
        data: {
          walletId: wallet.id,
          userId: admin.id,
          amount: 5000,
          balanceAfter: 5000,
          type: "INITIAL_GRANT",
          description: "Initial admin studio credits",
        },
      });
    }
  }

  console.log("Database seed completed.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
