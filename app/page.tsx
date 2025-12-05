import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  Code2,
  Cpu,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  MousePointer,
  Play,
  Rocket,
  Search,
  Shield,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { generateFAQSchema, siteConfig } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "TopTools - Free Online Tools for Images, PDFs, Text & Developers",
  description:
    "Free online tools to compress images, edit PDFs, transform text, and more. 17+ tools that run entirely in your browser. Fast, secure, no signup required.",
  keywords: [
    "free online tools",
    "image compressor",
    "pdf tools",
    "text tools",
    "developer tools",
    "compress images online",
    "merge pdf online",
    "json formatter",
    "word counter",
    "browser tools",
    "no signup tools",
    "privacy first tools",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "TopTools - Free Online Tools for Images, PDFs, Text & Developers",
    description:
      "Free online tools to compress images, edit PDFs, transform text, and more. 17+ tools that run entirely in your browser.",
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "TopTools - Free Online Tools",
      },
    ],
    type: "website",
  },
};

const homepageFAQs = [
  {
    question: "Are TopTools really free to use?",
    answer:
      "Yes, all tools on TopTools are completely free to use with no limitations. There's no signup required, no watermarks, and no hidden fees.",
  },
  {
    question: "Is my data safe when using TopTools?",
    answer:
      "Absolutely! All processing happens directly in your browser. Your files never leave your device or get uploaded to any server, ensuring complete privacy and security.",
  },
  {
    question: "Do I need to install any software?",
    answer:
      "No installation is required. TopTools works entirely in your web browser on any device - desktop, tablet, or mobile. Just open the website and start using the tools.",
  },
  {
    question: "What types of tools are available?",
    answer:
      "TopTools offers 17+ free tools including image tools (compress, resize, crop, convert), PDF tools (merge, split, compress, protect), text tools (word counter, case converter), and developer tools (JSON formatter, Base64 encoder).",
  },
  {
    question: "Can I use these tools offline?",
    answer:
      "Most of our tools work offline once the page is loaded. Since all processing happens in your browser, you don't need an active internet connection after the initial page load.",
  },
  {
    question: "Are there any file size limitations?",
    answer:
      "File size limits depend on your device's memory capabilities since processing happens locally. Generally, files up to 100MB work smoothly, but larger files may require more processing time.",
  },
];

const features = [
  {
    icon: Zap,
    title: "Blazing Fast",
    description:
      "Client-side processing means instant results with zero upload wait time.",
    gradient: "from-amber-400 to-orange-500",
    color: "text-amber-500",
  },
  {
    icon: Shield,
    title: "100% Private",
    description:
      "Your files never leave your device. Complete privacy guaranteed.",
    gradient: "from-emerald-400 to-teal-500",
    color: "text-emerald-500",
  },
  {
    icon: Globe,
    title: "Cross Platform",
    description: "Works on any device - desktop, tablet, or mobile browser.",
    gradient: "from-cyan-400 to-blue-500",
    color: "text-cyan-500",
  },
  {
    icon: MousePointer,
    title: "No Signup",
    description:
      "Jump straight into using tools. No accounts or forms required.",
    gradient: "from-violet-400 to-purple-500",
    color: "text-violet-500",
  },
];

// Stats will be computed in the component

const useCases = [
  {
    icon: ImageIcon,
    title: "Designers",
    description:
      "Compress images, convert formats, and create color palettes for your projects.",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: Code2,
    title: "Developers",
    description:
      "Format JSON, encode Base64, test regex, and debug with developer tools.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: FileText,
    title: "Content Creators",
    description:
      "Merge PDFs, extract text, count words, and optimize your documents.",
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    icon: Search,
    title: "SEO Professionals",
    description:
      "Generate meta tags, create sitemaps, and optimize your website's SEO.",
    gradient: "from-emerald-500 to-teal-500",
  },
];

const howItWorks = [
  {
    step: "01",
    title: "Choose Your Tool",
    description: "Browse our collection and select the tool you need.",
    icon: Search,
  },
  {
    step: "02",
    title: "Upload or Input",
    description: "Add your file or enter your data directly in the browser.",
    icon: FileText,
  },
  {
    step: "03",
    title: "Process Locally",
    description: "Everything happens in your browser - no server uploads.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Download Result",
    description: "Get your processed file or transformed data instantly.",
    icon: ArrowDown,
  },
];

import { PopularToolsSection } from "@/components/home/popular-tools-section";
import { NewToolsSection } from "@/components/home/new-tools-section";
import {
  fetchToolCount,
  fetchAllCategories,
  fetchToolsByCategorySlug,
} from "@/lib/api-utils";

export default async function HomePage() {
  const totalTools = await fetchToolCount();
  const categories = await fetchAllCategories();

  const stats = [
    { label: "Free Tools", value: `${totalTools}+`, icon: Sparkles },
    {
      label: "Categories",
      value: categories.length.toString(),
      icon: Layers,
    },
    { label: "Users Served", value: "100K+", icon: Users },
    { label: "Files Processed", value: "1M+", icon: FileText },
  ];
  return (
    <>
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateFAQSchema(homepageFAQs)),
        }}
      />

      <div className="relative">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 sm:pt-32 sm:pb-40 overflow-hidden">
          {/* Enhanced Hero background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/30 via-blue-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
            <div
              className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-violet-500/25 via-purple-500/15 to-transparent rounded-full blur-3xl animate-pulse"
              style={{ animationDelay: "1s" }}
            />
            <div
              className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-cyan-500/20 via-transparent to-transparent rounded-full blur-3xl animate-pulse"
              style={{ animationDelay: "2s" }}
            />
            {/* Animated grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              {/* Enhanced Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm px-5 py-2 text-sm font-medium text-primary mb-8 animate-slide-up shadow-lg">
                <Sparkles
                  className="h-4 w-4 animate-spin"
                  style={{ animationDuration: "3s" }}
                />
                <span>{totalTools}+ Free Tools Available</span>
                <ChevronRight className="h-4 w-4" />
              </div>

              {/* Main Heading with gradient */}
              <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl animate-slide-up stagger-1">
                <span className="block">Online Tools That</span>
                <span className="block mt-2 bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                  Just Work
                </span>
              </h1>

              {/* Enhanced Subtitle */}
              <p className="mt-8 text-xl text-muted-foreground sm:text-2xl max-w-3xl mx-auto leading-relaxed animate-slide-up stagger-2">
                Compress images, merge PDFs, format JSON, and more—all in your
                browser.{" "}
                <span className="font-semibold text-foreground">
                  No uploads
                </span>
                , no signups,{" "}
                <span className="font-semibold text-foreground">
                  completely free
                </span>
                .
              </p>

              {/* Enhanced CTA Buttons */}
              <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up stagger-3">
                <Button
                  asChild
                  size="lg"
                  className="h-14 px-10 rounded-full text-base font-semibold group btn-glow shadow-2xl"
                >
                  <Link href="/tools">
                    Browse All Tools
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 px-10 rounded-full text-base font-semibold border-2 hover:bg-accent/50 backdrop-blur-sm"
                >
                  <Link href="/tools/image/compressor" className="group">
                    <Star className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                    Try Image Compressor
                  </Link>
                </Button>
              </div>

              {/* Enhanced Trust indicators */}
              <div className="mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 text-sm animate-slide-up stagger-4">
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-card/50 backdrop-blur-sm border">
                  <Cpu className="h-5 w-5 text-primary" />
                  <span className="font-medium">Runs locally in browser</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-card/50 backdrop-blur-sm border">
                  <Shield className="h-5 w-5 text-emerald-500" />
                  <span className="font-medium">Privacy first</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-card/50 backdrop-blur-sm border">
                  <Globe className="h-5 w-5 text-cyan-500" />
                  <span className="font-medium">Any device, anywhere</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="relative py-16 border-y bg-muted/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="text-center group"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 mb-4 group-hover:scale-110 transition-transform">
                    <stat.icon className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-4xl font-extrabold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section - Enhanced */}
        <section className="relative py-24 border-y bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4 rounded-full px-4 py-1">
                Why Choose TopTools
              </Badge>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Built for Speed & Privacy
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to get work done, without compromising on
                security or performance.
              </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => (
                <Card
                  key={feature.title}
                  className="group relative overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:border-primary/50"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardHeader>
                  <div
                    className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl mb-4",
                        feature.gradient
                      )}
                    >
                      <feature.icon className="h-7 w-7 text-white" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="relative py-24 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4 rounded-full px-4 py-1">
                Simple Process
              </Badge>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                How It Works
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Get started in seconds with our straightforward process.
              </p>
                  </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
              {howItWorks.map((step, index) => (
                <div
                  key={step.step}
                  className="relative text-center group"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Connector line */}
                  {index < howItWorks.length - 1 && (
                    <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/50 to-primary/10 z-0" />
                  )}

                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border-2 border-primary/30 mb-6 group-hover:scale-110 transition-transform">
                      <step.icon className="h-10 w-10 text-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      {step.step}
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="relative py-24 border-y">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4 rounded-full px-4 py-1">
                Perfect For
                </Badge>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Tools for Every Professional
                </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Whether you're a designer, developer, or content creator, we've
                got you covered.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {useCases.map((useCase, index) => (
                <Card
                  key={useCase.title}
                  className="group relative overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div
                    className={cn(
                      "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity",
                      useCase.gradient
                    )}
                  />
                  <CardHeader>
                    <div
                      className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg transition-transform duration-300 group-hover:scale-110 mb-4",
                        useCase.gradient
                    )}
                  >
                      <useCase.icon className="h-7 w-7 text-white" />
                  </div>
                    <CardTitle className="text-xl">{useCase.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {useCase.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Tool Categories */}
        <section className="py-24 sm:py-32 bg-muted/30">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4 rounded-full px-4 py-1">
                Browse by Category
                  </Badge>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Tools for Every Need
                  </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Explore our collection of free online tools organized by
                category.
              </p>
              </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories
                .slice(0, 8)
                .map(async (category: any, index: number) => {
                  const categoryTools = await fetchToolsByCategorySlug(
                    category.slug
                  );
                  const { getIconByName } = await import("@/lib/icon-utils");
                  const IconComponent = category.icon
                    ? getIconByName(category.icon)
                    : null;

                  return (
                  <Link
                      key={category.id}
                      href={`/tools?category=${category.slug}`}
                      className="group tool-card relative rounded-2xl border-2 bg-card p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hover:border-primary/50"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                    <div
                      className={cn(
                          "flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl icon-container",
                          category.gradient || "from-blue-500 to-purple-500"
                      )}
                    >
                        {IconComponent ? (
                          <IconComponent className="h-8 w-8 text-white" />
                        ) : (
                          <Layers className="h-8 w-8 text-white" />
                        )}
                    </div>

                      <h3 className="mt-6 text-xl font-semibold">
                        {category.name}
                      </h3>
                      <p className="mt-3 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {category.description || ""}
                    </p>

                      <div className="mt-6 flex items-center justify-between pt-4 border-t">
                        <span className="text-sm font-semibold text-primary">
                          {categoryTools.length} tools
                        </span>
                        <ChevronRight className="h-5 w-5 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
                      </div>
                    </Link>
                  );
                })}
            </div>

            <div className="mt-12 text-center">
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full"
              >
                <Link href="/tools">
                  View All Categories
                  <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
              </Button>
              </div>
            </div>
          </section>

        {/* Popular Tools */}
        <PopularToolsSection />

        {/* New Tools */}
        <NewToolsSection />

        {/* Enhanced CTA Section */}
        <section className="border-t">
          <div className="container mx-auto px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 p-8 sm:p-12 lg:p-20">
              {/* Enhanced floating elements */}
              <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-white/10 blur-3xl animate-pulse" />
              <div
                className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-white/10 blur-3xl animate-pulse"
                style={{ animationDelay: "1s" }}
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-white/5 blur-3xl" />

              <div className="relative text-center">
                <Rocket className="h-16 w-16 text-white mx-auto mb-6 animate-bounce" />
                <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Ready to Boost Your Productivity?
                </h2>
                <p className="mt-6 text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
                  Start using our free tools now. No signup required, no
                  limitations—just get things done.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button
                    asChild
                    size="lg"
                    className="h-14 px-10 rounded-full bg-white text-violet-700 hover:bg-white/90 font-semibold text-lg shadow-2xl"
                  >
                    <Link href="/tools">
                      Explore All Tools
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="h-14 px-10 rounded-full border-2 border-white/30 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 font-semibold text-lg"
                  >
                    <Link href="/tools/image/compressor">
                      Try Now
                      <Play className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced FAQ Section with Accordion */}
        <section className="border-t bg-muted/30 py-24 sm:py-32">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4 rounded-full px-4 py-1">
                Got Questions?
              </Badge>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Find answers to common questions about TopTools.
              </p>
            </div>

            <div className="mx-auto mt-12 max-w-3xl">
              <Accordion type="single" collapsible className="space-y-4">
                {homepageFAQs.map((faq, index) => (
                  <AccordionItem
                    key={index}
                    value={`item-${index}`}
                    className="rounded-2xl border-2 bg-card px-6 data-[state=open]:border-primary/50 transition-colors"
                  >
                    <AccordionTrigger className="text-left font-semibold py-6 hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
