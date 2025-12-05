import { ComponentType } from "react";

// Import tool components by category
// Audio Tools
import { AudioConverter } from "@/components/tools/audio/converter";
import { AudioMerger } from "@/components/tools/audio/merger";
import { MP3TagEditor } from "@/components/tools/audio/mp3-metadata";
import { AudioSpeedChanger } from "@/components/tools/audio/speed";
import { TextToSpeech } from "@/components/tools/audio/text-to-speech";
import { AudioTrimmer } from "@/components/tools/audio/trimmer";
import { VolumeChanger } from "@/components/tools/audio/volume";

// Calculator Tools
import { AgeCalculator as CalcAgeCalculator } from "@/components/tools/calc/age";
import { AreaCalculator } from "@/components/tools/calc/area";
import { BMICalculator as CalcBMICalculator } from "@/components/tools/calc/bmi";
import { Countdown } from "@/components/tools/calc/countdown";
import { DateCalculator as CalcDateCalculator } from "@/components/tools/calc/date";
import { DateDiff } from "@/components/tools/calc/date-diff";
import { DiscountCalculator } from "@/components/tools/calc/discount";
import { FuelCostCalculator } from "@/components/tools/calc/fuel";
import { GpaCalculator } from "@/components/tools/calc/gpa";
import { InvoiceGenerator } from "@/components/tools/calc/invoice";
import { LengthConverter } from "@/components/tools/calc/length";
import { LoanCalculator as CalcLoanCalculator } from "@/components/tools/calc/loan";
import { MortgageCalculator as CalcMortgageCalculator } from "@/components/tools/calc/mortgage";
import { NumberBaseConverter } from "@/components/tools/calc/number-base";
import { PercentageCalculator } from "@/components/tools/calc/percentage";
import { ScientificCalculator } from "@/components/tools/calc/scientific";
import { Stopwatch as CalcStopwatch } from "@/components/tools/calc/stopwatch";
import { TemperatureConverter } from "@/components/tools/calc/temperature";
import { TimeCalculator } from "@/components/tools/calc/time";
import { TimezoneConverter as CalcTimezoneConverter } from "@/components/tools/calc/timezone";
import { TipCalculator as CalcTipCalculator } from "@/components/tools/calc/tip";
import { UnitConverter } from "@/components/tools/calc/unit-converter";
import { VolumeCalculator } from "@/components/tools/calc/volume";
import { WeightConverter } from "@/components/tools/calc/weight";
import { WorldClock } from "@/components/tools/calc/world-clock";

// Color Tools
import { ColorBlindnessSimulator } from "@/components/tools/color/blindness-simulator";
import { ContrastChecker } from "@/components/tools/color/contrast-checker";
import { ColorConverter } from "@/components/tools/color/converter";
import { ExtractColorsfromImage } from "@/components/tools/color/from-image";
import { GradientGenerator } from "@/components/tools/color/gradient-generator";
import { ColorMixer } from "@/components/tools/color/mixer";
import { PaletteGenerator } from "@/components/tools/color/palette-generator";
import { ColorPicker } from "@/components/tools/color/picker";
import { ColorShades } from "@/components/tools/color/shades";
import { TailwindColorFinder } from "@/components/tools/color/tailwind-colors";

// Data Tools
import { CSVMerger } from "@/components/tools/data/csv-merger";
import { CSVSplitter } from "@/components/tools/data/csv-splitter";
import { CSVToJSON } from "@/components/tools/data/csv-to-json";
import { CSVViewer } from "@/components/tools/data/csv-viewer";
import { ExceltoJSON } from "@/components/tools/data/excel-to-json";
import { JSONFormatter } from "@/components/tools/data/json-formatter";
import { JsonToCsv } from "@/components/tools/data/json-to-csv";
import { JSONtoExcel } from "@/components/tools/data/json-to-excel";
import { JSONToXML } from "@/components/tools/data/json-to-xml";
import { JsonToYaml } from "@/components/tools/data/json-to-yaml";
import { XMLToJSON } from "@/components/tools/data/xml-to-json";
import { YamlToJson } from "@/components/tools/data/yaml-to-json";

// DateTime Tools
import { AgeCalculator as DatetimeAgeCalculator } from "@/components/tools/datetime/age";
import { DateCalculator as DatetimeDateCalculator } from "@/components/tools/datetime/calculator";
import { CountdownTimer } from "@/components/tools/datetime/countdown";
import { CronExpressionParser as DatetimeCronExpressionParser } from "@/components/tools/datetime/cron";
import { Stopwatch as DatetimeStopwatch } from "@/components/tools/datetime/stopwatch";
import { TimestampConverter as DatetimeTimestampConverter } from "@/components/tools/datetime/timestamp";
import { TimezoneConverter as DatetimeTimezoneConverter } from "@/components/tools/datetime/timezone";

// Developer Tools
import { Base64 } from "@/components/tools/dev/base64";
import { CodeBeautifier } from "@/components/tools/dev/beautifier";
import { ChmodCalculator } from "@/components/tools/dev/chmod-calculator";
import { CronGenerator } from "@/components/tools/dev/cron-generator";
import { CronExpressionParser as DevCronExpressionParser } from "@/components/tools/dev/cron-parser";
import { CSSGenerator } from "@/components/tools/dev/css-generator";
import { CssMinifier } from "@/components/tools/dev/css-minifier";
import { CodeDiffChecker } from "@/components/tools/dev/diff-checker";
import { HTMLEncoder } from "@/components/tools/dev/html-encoder";
import { HTMLtoMarkdown } from "@/components/tools/dev/html-to-markdown";
import { JsMinifier } from "@/components/tools/dev/js-minifier";
import { JsonFormatter } from "@/components/tools/dev/json-formatter";
import { JsonPath } from "@/components/tools/dev/json-path";
import { JSONPathFinder } from "@/components/tools/dev/json-path-finder";
import { JWTDecoder as DevJWTDecoder } from "@/components/tools/dev/jwt-decoder";
import { MarkdownPreview } from "@/components/tools/dev/markdown-preview";
import { MarkdowntoHTML } from "@/components/tools/dev/markdown-to-html";
import { CodeMinifier } from "@/components/tools/dev/minifier";
import { RegexTester } from "@/components/tools/dev/regex-tester";
import { SqlFormatter } from "@/components/tools/dev/sql-formatter";
import { TimestampConverter as DevTimestampConverter } from "@/components/tools/dev/timestamp-converter";
import { URLEncoder as DevURLEncoder } from "@/components/tools/dev/url-encoder";
import { UUIDGenerator as DevUUIDGenerator } from "@/components/tools/dev/uuid-generator";
import { XMLFormatter } from "@/components/tools/dev/xml-formatter";

// Education Tools
import { CitationGenerator } from "@/components/tools/education/citations";
import { FlashcardGenerator } from "@/components/tools/education/flashcards";
import { GPACalculator } from "@/components/tools/education/gpa";
import { QuizGenerator } from "@/components/tools/education/quiz";
import { WordCounter as EducationWordCounter } from "@/components/tools/education/word-counter";

// Encoding Tools
import { ASCIIConverter } from "@/components/tools/encoding/ascii";
import { HexConverter } from "@/components/tools/encoding/hex";
import { JWTDecoder as EncodingJWTDecoder } from "@/components/tools/encoding/jwt";
import { UnicodeConverter } from "@/components/tools/encoding/unicode";
import { URLEncoder as EncodingURLEncoder } from "@/components/tools/encoding/url";

// File Tools
import { Base64Tool } from "@/components/tools/file/base64";
import { FileCombiner } from "@/components/tools/file/combiner";
import { FileComparer } from "@/components/tools/file/comparer";
import { FileHash } from "@/components/tools/file/hash";
import { BulkFileRenamer } from "@/components/tools/file/renamer";
import { FileSizeConverter } from "@/components/tools/file/size";
import { FileSizeAnalyzer } from "@/components/tools/file/size-analyzer";
import { FileSplitter } from "@/components/tools/file/splitter";
import { FileTypeChecker } from "@/components/tools/file/type-checker";
import { ZipCreator } from "@/components/tools/file/zip-creator";
import { ZipExtractor } from "@/components/tools/file/zip-extractor";

// Finance Tools
import { CurrencyConverter } from "@/components/tools/finance/currency";
import { InvestmentCalculator } from "@/components/tools/finance/investment";
import { LoanCalculator as FinanceLoanCalculator } from "@/components/tools/finance/loan";
import { MortgageCalculator as FinanceMortgageCalculator } from "@/components/tools/finance/mortgage";
import { TaxCalculator } from "@/components/tools/finance/tax";
import { TipCalculator as FinanceTipCalculator } from "@/components/tools/finance/tip";

// Health Tools
import { BMICalculator as HealthBMICalculator } from "@/components/tools/health/bmi";
import { BodyFatCalculator } from "@/components/tools/health/body-fat";
import { CalorieCalculator } from "@/components/tools/health/calories";
import { PregnancyCalculator } from "@/components/tools/health/pregnancy";
import { WaterIntakeCalculator } from "@/components/tools/health/water";

// Image Tools
import { BackgroundRemover } from "@/components/tools/image/background-remover";
import { ImageBlur } from "@/components/tools/image/blur";
import { ImageBrightness } from "@/components/tools/image/brightness";
import { ImageCollage } from "@/components/tools/image/collage";
import { ImageColorPicker } from "@/components/tools/image/color-picker";
import { ImageCompressorTool } from "@/components/tools/image/image-compressor";
import { ImageConverter as ImageImageConverter } from "@/components/tools/image/converter";
import { ImageCropper } from "@/components/tools/image/cropper";
import { ImageFilters } from "@/components/tools/image/filters";
import { ImageFlip } from "@/components/tools/image/flip";
import { Base64ToImage } from "@/components/tools/image/from-base64";
import { GifMaker } from "@/components/tools/image/gif-maker";
import { ImageGrayscale } from "@/components/tools/image/grayscale";
import { IcoConverter } from "@/components/tools/image/ico-converter";
import { ImageMetadata } from "@/components/tools/image/metadata";
import { NoiseGenerator } from "@/components/tools/image/noise-generator";
import { ImagePixelate } from "@/components/tools/image/pixelate";
import { ImageResizer } from "@/components/tools/image/resizer";
import { ImageRotate } from "@/components/tools/image/rotate";
import { ImageToBase64 } from "@/components/tools/image/to-base64";
import { ImageWatermark } from "@/components/tools/image/watermark";

// Network Tools
import { BrowserInfo } from "@/components/tools/network/browser-info";
import { DNSLookup } from "@/components/tools/network/dns-lookup";
import { HttpHeaders } from "@/components/tools/network/http-headers";
import { IPAddressLookup } from "@/components/tools/network/ip-lookup";
import { MyIP } from "@/components/tools/network/my-ip";
import { PingTool } from "@/components/tools/network/ping";
import { PortChecker } from "@/components/tools/network/port-checker";
import { RedirectChecker } from "@/components/tools/network/redirect-checker";
import { Traceroute } from "@/components/tools/network/traceroute";
import { URLParser } from "@/components/tools/network/url-parser";
import { UserAgent } from "@/components/tools/network/user-agent";
import { WHOISLookup } from "@/components/tools/network/whois";

// PDF Tools
import { PDFCompressor } from "@/components/tools/pdf/compressor";
import { PdfExtractImages } from "@/components/tools/pdf/extract-images";
import { PdfExtractText } from "@/components/tools/pdf/extract-text";
import { HTMLtoPDF } from "@/components/tools/pdf/from-html";
import { WordtoPDF } from "@/components/tools/pdf/from-word";
import { PDFMerger } from "@/components/tools/pdf/merger";
import { PdfPageNumbers } from "@/components/tools/pdf/page-numbers";
import { ProtectPDF } from "@/components/tools/pdf/protect";
import { PdfRotate } from "@/components/tools/pdf/rotate";
import { PdfSign } from "@/components/tools/pdf/sign";
import { PDFSplitter } from "@/components/tools/pdf/splitter";
import { PDFToImage } from "@/components/tools/pdf/to-image";
import { PDFtoWord } from "@/components/tools/pdf/to-word";
import { UnlockPDF } from "@/components/tools/pdf/unlock";
import { PdfWatermark } from "@/components/tools/pdf/watermark";

// Productivity Tools
import { ExpenseTracker } from "@/components/tools/productivity/expense-tracker";
import { MeetingTimeFinder } from "@/components/tools/productivity/meeting-planner";
import { QuickNoteTaker } from "@/components/tools/productivity/notes";
import { PasswordGenerator as ProductivityPasswordGenerator } from "@/components/tools/productivity/password-generator";
import { PomodoroTimer } from "@/components/tools/productivity/pomodoro";
import { TodoListGenerator } from "@/components/tools/productivity/todo";

// QR Code Tools
import { Barcode } from "@/components/tools/qrcode/barcode";
import { BarcodeReader } from "@/components/tools/qrcode/barcode-reader";
import { QRGenerator } from "@/components/tools/qrcode/generator";
import { QRCodeReader } from "@/components/tools/qrcode/reader";
import { vCardQRGenerator } from "@/components/tools/qrcode/vcard";
import { WifiQR } from "@/components/tools/qrcode/wifi";

// Random Tools
import { CoinFlip } from "@/components/tools/random/coin-flip";
import { RandomColor } from "@/components/tools/random/color";
import { DiceRoller } from "@/components/tools/random/dice";
import { FakeDataGenerator } from "@/components/tools/random/fake-data";
import { MockAPIGenerator } from "@/components/tools/random/mock-api";
import { NameGenerator } from "@/components/tools/random/name-generator";
import { RandomNumber } from "@/components/tools/random/number";
import { RandomPicker } from "@/components/tools/random/picker";
import { RandomQuote } from "@/components/tools/random/quote";
import { TeamGenerator } from "@/components/tools/random/team-generator";
import { UUIDGenerator as RandomUUIDGenerator } from "@/components/tools/random/uuid";

// Security Tools
import { AESEncryption } from "@/components/tools/security/aes";
import { BcryptGenerator } from "@/components/tools/security/bcrypt-generator";
import { CSRGenerator } from "@/components/tools/security/csr-generator";
import { Encryption } from "@/components/tools/security/encryption";
import { HashGenerator } from "@/components/tools/security/hash-generator";
import { HashIdentifier } from "@/components/tools/security/hash-identifier";
import { HTPasswdGenerator } from "@/components/tools/security/htpasswd";
import { MD5Generator } from "@/components/tools/security/md5";
import { PasswordGenerator as SecurityPasswordGenerator } from "@/components/tools/security/password-generator";
import { PasswordStrength } from "@/components/tools/security/password-strength";
import { RSAKeyGenerator } from "@/components/tools/security/rsa-generator";
import { SSLCertificateChecker } from "@/components/tools/security/ssl-checker";

// SEO Tools
import { KeywordDensity } from "@/components/tools/seo/keyword-density";
import { MetaGenerator } from "@/components/tools/seo/meta-generator";
import { OpenGraphGenerator } from "@/components/tools/seo/og-generator";
import { RobotsTxtGenerator } from "@/components/tools/seo/robots-generator";
import { SchemaMarkupGenerator } from "@/components/tools/seo/schema-generator";
import { SERPPreview } from "@/components/tools/seo/serp-preview";
import { SitemapGenerator } from "@/components/tools/seo/sitemap-generator";
import { TwitterCardGenerator } from "@/components/tools/seo/twitter-card";

// Social Tools
import { FacebookCoverMaker } from "@/components/tools/social/facebook-cover";
import { HashtagGenerator } from "@/components/tools/social/hashtag-generator";
import { SocialMediaImageSizes } from "@/components/tools/social/image-sizes";
import { InstagramBio } from "@/components/tools/social/instagram-bio";
import { InstagramPhotoDownloader } from "@/components/tools/social/instagram-downloader";
import { LinkedInBannerMaker } from "@/components/tools/social/linkedin-banner";
import { SocialPostPreview } from "@/components/tools/social/post-preview";
import { TwitterCounter } from "@/components/tools/social/twitter-counter";
import { TwitterImageResizer } from "@/components/tools/social/twitter-resize";
import { YoutubeThumbnail } from "@/components/tools/social/youtube-thumbnail";

// Text Tools
import { CaseConverter as TextCaseConverter } from "@/components/tools/text/case-converter";
import { WordCounter as TextWordCounter } from "@/components/tools/text/counter";
import { TextDiff as TextTextDiff } from "@/components/tools/text/diff";
import { ExtractEmails } from "@/components/tools/text/extract-emails";
import { ExtractNumbers } from "@/components/tools/text/extract-numbers";
import { ExtractURLs } from "@/components/tools/text/extract-urls";
import { FancyTextGenerator } from "@/components/tools/text/fancy";
import { TextFormatter } from "@/components/tools/text/formatter";
import { InvisibleTextGenerator } from "@/components/tools/text/invisible";
import { LineNumbers } from "@/components/tools/text/line-numbers";
import { LoremGenerator } from "@/components/tools/text/lorem-generator";
import { RandomString } from "@/components/tools/text/random-string";
import { RemoveDuplicates } from "@/components/tools/text/remove-duplicates";
import { FindReplace } from "@/components/tools/text/replace";
import { TextReverse } from "@/components/tools/text/reverse";
import { SlugGenerator } from "@/components/tools/text/slug";
import { SortLines } from "@/components/tools/text/sort-lines";
import { TextDiff as TextTextDiff1 } from "@/components/tools/text/text-diff";
import { TextRepeater } from "@/components/tools/text/text-repeater";
import { TexttoSpeech } from "@/components/tools/text/to-speech";
import { TextTrim } from "@/components/tools/text/trim";
import { WhitespaceRemover } from "@/components/tools/text/whitespace-remover";

// Video Tools
import { VideoCompressor } from "@/components/tools/video/compressor";
import { VideoConverter } from "@/components/tools/video/converter";
import { VideoMetadataViewer } from "@/components/tools/video/metadata";
import { VideoThumbnail } from "@/components/tools/video/thumbnail";
import { VideotoGIF } from "@/components/tools/video/to-gif";
import { VideoTrimmer } from "@/components/tools/video/trimmer";

// Writing Tools
import { CaseConverter as WritingCaseConverter } from "@/components/tools/writing/case-converter";
import { HeadlineAnalyzer } from "@/components/tools/writing/headline-analyzer";
import { LoremIpsum } from "@/components/tools/writing/lorem-ipsum";
import { TextParaphraser } from "@/components/tools/writing/paraphraser";
import { PlagiarismChecker } from "@/components/tools/writing/plagiarism";
import { QuoteGenerator } from "@/components/tools/writing/quote-generator";
import { ReadingTime } from "@/components/tools/writing/reading-time";
import { TextStatistics } from "@/components/tools/writing/statistics";
import { TextSummarizer } from "@/components/tools/writing/summarizer";
import { WordFrequency } from "@/components/tools/writing/word-frequency";

export const toolComponents: Record<string, ComponentType> = {
  // Audio Tools
  "audio-converter": AudioConverter,
  "audio-merger": AudioMerger,
  "mp3-metadata": MP3TagEditor,
  "audio-speed": AudioSpeedChanger,
  "text-to-speech": TextToSpeech,
  "audio-trimmer": AudioTrimmer,
  "audio-volume": VolumeChanger,

  // Calculator Tools (no calc- prefix)
  "scientific-calculator": ScientificCalculator,
  "percentage-calculator": PercentageCalculator,
  "unit-converter": UnitConverter,
  "length-converter": LengthConverter,
  "weight-converter": WeightConverter,
  "temperature-converter": TemperatureConverter,
  "area-calculator": AreaCalculator,
  "volume-calculator": VolumeCalculator,
  "age-calculator": CalcAgeCalculator,
  "date-calculator": CalcDateCalculator,
  "time-calculator": TimeCalculator,
  "timezone-converter": CalcTimezoneConverter,
  "binary-converter": NumberBaseConverter,
  "loan-calculator": CalcLoanCalculator,
  "tip-calculator": CalcTipCalculator,
  "discount-calculator": DiscountCalculator,
  "fuel-calculator": FuelCostCalculator,
  stopwatch: CalcStopwatch,
  "countdown-timer": Countdown,
  "date-difference": DateDiff,
  "world-clock": WorldClock,
  "gpa-calculator": GpaCalculator,
  "mortgage-calculator": CalcMortgageCalculator,
  "invoice-generator": InvoiceGenerator,

  // Color Tools
  "color-picker": ColorPicker,
  "color-converter": ColorConverter,
  "palette-generator": PaletteGenerator,
  "gradient-generator": GradientGenerator,
  "color-contrast-checker": ContrastChecker,
  "color-blindness-simulator": ColorBlindnessSimulator,
  "color-shades": ColorShades,
  "color-mixer": ColorMixer,
  "tailwind-colors": TailwindColorFinder,
  "color-from-image": ExtractColorsfromImage,

  // Data Tools (no data- prefix)
  "csv-viewer": CSVViewer,
  "csv-to-json": CSVToJSON,
  "json-to-csv": JsonToCsv,
  "excel-to-json": ExceltoJSON,
  "json-to-excel": JSONtoExcel,
  "csv-splitter": CSVSplitter,
  "csv-merger": CSVMerger,
  "xml-to-json": XMLToJSON,
  "json-to-xml": JSONToXML,
  "json-formatter-data": JSONFormatter,
  "yaml-to-json": YamlToJson,
  "json-to-yaml": JsonToYaml,

  // DateTime Tools (no datetime- prefix)
  "timestamp-converter": DatetimeTimestampConverter,
  "cron-parser": DatetimeCronExpressionParser,

  // Developer Tools (no dev- prefix)
  "json-formatter": JsonFormatter,
  "base64-encoder": Base64,
  "code-minifier": CodeMinifier,
  "code-beautifier": CodeBeautifier,
  "html-encoder": HTMLEncoder,
  "url-encoder": DevURLEncoder,
  "jwt-decoder": DevJWTDecoder,
  "regex-tester": RegexTester,
  "sql-formatter": SqlFormatter,
  "xml-formatter": XMLFormatter,
  "yaml-json": JsonFormatter, // Note: This might need a separate component
  "json-csv": JsonFormatter, // Note: This might need a separate component
  "markdown-preview": MarkdownPreview,
  "markdown-to-html": MarkdowntoHTML,
  "html-to-markdown": HTMLtoMarkdown,
  "css-generator": CSSGenerator,
  "uuid-generator": DevUUIDGenerator,
  "diff-checker": CodeDiffChecker,
  "json-path-finder": JSONPathFinder,
  "escape-unescape": CodeDiffChecker, // Note: This might need a separate component
  "css-minifier": CssMinifier,
  "js-minifier": JsMinifier,
  "cron-generator": CronGenerator,
  "json-path": JsonPath,
  "chmod-calculator": ChmodCalculator,

  // Education Tools (no education- prefix)
  "flashcard-generator": FlashcardGenerator,
  "quiz-generator": QuizGenerator,
  "citation-generator": CitationGenerator,
  "word-counter-edu": EducationWordCounter,

  // Encoding Tools (no encoding- prefix)
  "url-encoder-encoding": EncodingURLEncoder,
  "hex-converter": HexConverter,
  "ascii-converter": ASCIIConverter,
  "unicode-converter": UnicodeConverter,

  // File Tools (keep file- prefix for some)
  "file-renamer": BulkFileRenamer,
  "file-splitter": FileSplitter,
  "file-combiner": FileCombiner,
  "zip-creator": ZipCreator,
  "zip-extractor": ZipExtractor,
  "file-type-checker": FileTypeChecker,
  "file-hash": FileHash,
  "file-size": FileSizeConverter,
  "file-size-analyzer": FileSizeAnalyzer,
  "file-comparer": FileComparer,

  // Finance Tools (no finance- prefix)
  "currency-converter": CurrencyConverter,
  "investment-calculator": InvestmentCalculator,
  "tax-calculator": TaxCalculator,

  // Health Tools (no health- prefix)
  "bmi-calculator": HealthBMICalculator,
  "calorie-calculator": CalorieCalculator,
  "body-fat-calculator": BodyFatCalculator,
  "water-intake": WaterIntakeCalculator,
  "pregnancy-calculator": PregnancyCalculator,

  // Image Tools
  "image-compressor": ImageCompressorTool,
  "image-resizer": ImageResizer,
  "image-cropper": ImageCropper,
  "image-converter": ImageImageConverter,
  "image-rotate": ImageRotate,
  "image-flip": ImageFlip,
  "image-watermark": ImageWatermark,
  "image-filters": ImageFilters,
  "image-brightness": ImageBrightness,
  "image-blur": ImageBlur,
  "image-background-remover": BackgroundRemover,
  "image-collage": ImageCollage,
  "image-to-base64": ImageToBase64,
  "base64-to-image": Base64ToImage,
  "image-color-picker": ImageColorPicker,
  "image-metadata": ImageMetadata,
  "gif-maker": GifMaker,
  "ico-converter": IcoConverter,
  "image-pixelate": ImagePixelate,
  "image-grayscale": ImageGrayscale,
  "image-noise-generator": NoiseGenerator,

  // Network Tools (no network- prefix)
  "my-ip": MyIP,
  "ip-lookup": IPAddressLookup,
  "dns-lookup": DNSLookup,
  whois: WHOISLookup,
  "port-checker": PortChecker,
  ping: PingTool,
  traceroute: Traceroute,
  "http-headers": HttpHeaders,
  "redirect-checker": RedirectChecker,
  "url-parser": URLParser,
  "user-agent-parser": UserAgent,
  "browser-info": BrowserInfo,

  // PDF Tools
  "pdf-compressor": PDFCompressor,
  "pdf-merger": PDFMerger,
  "pdf-splitter": PDFSplitter,
  "pdf-to-image": PDFToImage,
  "pdf-protect": ProtectPDF,
  "pdf-unlock": UnlockPDF,
  "pdf-to-word": PDFtoWord,
  "word-to-pdf": WordtoPDF,
  "pdf-rotate": PdfRotate,
  "pdf-page-numbers": PdfPageNumbers,
  "pdf-watermark": PdfWatermark,
  "pdf-extract-text": PdfExtractText,
  "pdf-extract-images": PdfExtractImages,
  "html-to-pdf": HTMLtoPDF,
  "pdf-sign": PdfSign,

  // Productivity Tools (no productivity- prefix)
  "todo-generator": TodoListGenerator,
  "note-taker": QuickNoteTaker,
  "pomodoro-timer": PomodoroTimer,
  "password-generator-prod": ProductivityPasswordGenerator,
  "meeting-planner": MeetingTimeFinder,
  "expense-tracker": ExpenseTracker,

  // QR Code Tools (no qrcode- prefix)
  "qr-generator": QRGenerator,
  "qr-reader": QRCodeReader,
  "barcode-generator": Barcode,
  "barcode-reader": BarcodeReader,
  "wifi-qr": WifiQR,
  "vcard-qr": vCardQRGenerator,

  // Random Tools (no random- prefix)
  "random-number": RandomNumber,
  "coin-flip": CoinFlip,
  "dice-roller": DiceRoller,
  "random-picker": RandomPicker,
  "team-generator": TeamGenerator,
  "name-generator": NameGenerator,
  "color-random": RandomColor,
  "random-quote": RandomQuote,
  "uuid-random": RandomUUIDGenerator,
  "fake-data": FakeDataGenerator,
  "mock-api": MockAPIGenerator,

  // Security Tools (no security- prefix)
  "password-generator": SecurityPasswordGenerator,
  "password-strength": PasswordStrength,
  "hash-generator": HashGenerator,
  "hash-identifier": HashIdentifier,
  "md5-generator": MD5Generator,
  "sha256-generator": MD5Generator, // Note: Might need separate component
  "bcrypt-generator": BcryptGenerator,
  "text-encryption": Encryption,
  "aes-encryption": AESEncryption,
  "rsa-generator": RSAKeyGenerator,
  "ssl-checker": SSLCertificateChecker,
  "htpasswd-generator": HTPasswdGenerator,
  "csr-generator": CSRGenerator,

  // SEO Tools (no seo- prefix)
  "meta-tag-generator": MetaGenerator,
  "open-graph-generator": OpenGraphGenerator,
  "twitter-card-generator": TwitterCardGenerator,
  "robots-txt-generator": RobotsTxtGenerator,
  "sitemap-generator": SitemapGenerator,
  "keyword-density": KeywordDensity,
  "serp-preview": SERPPreview,
  "schema-generator": SchemaMarkupGenerator,

  // Social Tools (no social- prefix)
  "youtube-thumbnail": YoutubeThumbnail,
  "instagram-downloader": InstagramPhotoDownloader,
  "twitter-image-size": TwitterImageResizer,
  "linkedin-banner": LinkedInBannerMaker,
  "facebook-cover": FacebookCoverMaker,
  "social-image-sizes": SocialMediaImageSizes,
  "hashtag-generator": HashtagGenerator,
  "post-preview": SocialPostPreview,
  "twitter-counter": TwitterCounter,
  "instagram-bio": InstagramBio,

  // Text Tools (keep text- prefix)
  "text-case-converter": TextCaseConverter,
  "text-counter": TextWordCounter,
  "text-diff": TextTextDiff,
  "lorem-generator": LoremGenerator,
  "text-reverse": TextReverse,
  "text-replace": FindReplace,
  "text-remove-duplicates": RemoveDuplicates,
  "text-sort-lines": SortLines,
  "text-trim": TextTrim,
  "text-formatter": TextFormatter,
  "random-string": RandomString,
  "text-to-slug": SlugGenerator,
  "text-extract-emails": ExtractEmails,
  "text-extract-urls": ExtractURLs,
  "text-extract-numbers": ExtractNumbers,
  "invisible-text": InvisibleTextGenerator,
  "fancy-text": FancyTextGenerator,
  "text-line-numbers": LineNumbers,
  "text-whitespace-remover": WhitespaceRemover,
  "text-repeater": TextRepeater,

  // Video Tools
  "video-compressor": VideoCompressor,
  "video-converter": VideoConverter,
  "video-to-gif": VideotoGIF,
  "video-trimmer": VideoTrimmer,
  "video-thumbnail": VideoThumbnail,
  "video-metadata": VideoMetadataViewer,

  // Writing Tools (no writing- prefix)
  "reading-time": ReadingTime,
  "word-frequency": WordFrequency,
  "text-statistics": TextStatistics,
  "headline-analyzer": HeadlineAnalyzer,
  "quote-generator": QuoteGenerator,
  "article-rewriter": TextParaphraser,
  summarizer: TextSummarizer,
  "plagiarism-checker": PlagiarismChecker,
  "case-converter-writing": WritingCaseConverter,
};

// Type guard to check if a tool component exists
export function hasToolComponent(toolSlug: string): boolean {
  return toolSlug in toolComponents;
}

// Get tool component by ID
export function getToolComponent(toolSlug: string): ComponentType | undefined {
  return toolComponents[toolSlug];
}

// List of tools that are currently in development
// These tools should not show the tool header (use the same slug as in toolComponents)
const toolsInDevelopment = new Set<string>([
  "image-background-remover", // Uses ToolInDevelopment component
  // Add more tool slugs here as needed
]);

// Check if a tool is in development
export function isToolInDevelopment(toolSlug: string): boolean {
  return toolsInDevelopment.has(toolSlug);
}
