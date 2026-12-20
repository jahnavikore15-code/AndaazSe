import { Link } from 'react-router-dom';
import { ArrowRight, Cloud, Cpu, Database, Mic, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
        Our Story &amp; Architecture
      </span>
      <h1 className="mt-2 font-serif text-4xl font-bold text-tamarind-900">
        Because a family recipe is more than a{' '}
        <span className="italic text-terracotta-600">list of grams.</span>
      </h1>
      <p className="mt-4 text-base leading-relaxed text-tamarind-700">
        It is the pause before adding the milk. The aroma of roasted cumin that tells you the
        tadka is ready. The <em>“andaaz se”</em> intuition that rarely survives in a standard
        cookbook. Andaaz Se preserves both the exact spoken heritage and the practical cues a
        beginner needs to succeed.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-cream-300 bg-cream-50 p-5">
          <Mic className="h-6 w-6 text-terracotta-500" />
          <h2 className="mt-3 font-serif text-lg font-bold text-tamarind-900">
            Amazon S3 &amp; Transcribe
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-tamarind-700">
            Recordings are stored privately in S3 with AES-256 encryption and transcribed via
            Amazon Transcribe supporting Indian English and regional languages.
          </p>
        </div>

        <div className="rounded-2xl border border-cream-300 bg-cream-50 p-5">
          <Cpu className="h-6 w-6 text-saffron-600" />
          <h2 className="mt-3 font-serif text-lg font-bold text-tamarind-900">
            Strands Agents AI
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-tamarind-700">
            Configurable LLM provider (Amazon Bedrock, OpenAI, Anthropic, or Ollama) extracts
            steps, visual cues, and traditional tips while separating AI estimates from original words.
          </p>
        </div>

        <div className="rounded-2xl border border-cream-300 bg-cream-50 p-5">
          <Database className="h-6 w-6 text-heritage-600" />
          <h2 className="mt-3 font-serif text-lg font-bold text-tamarind-900">
            Serverless DynamoDB &amp; Lambda
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-tamarind-700">
            FastAPI packaged with Mangum for AWS Lambda and API Gateway, backed by DynamoDB and
            least-privilege IAM roles defined in AWS SAM.
          </p>
        </div>

        <div className="rounded-2xl border border-cream-300 bg-cream-50 p-5">
          <ShieldCheck className="h-6 w-6 text-heritage-500" />
          <h2 className="mt-3 font-serif text-lg font-bold text-tamarind-900">
            Transparent Demo Mode
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-tamarind-700">
            Runs out of the box locally with mock transcription and local JSON storage—clearly
            labelled as DEMO MODE until AWS credentials are configured.
          </p>
        </div>
      </div>

      <div className="mt-10 flex items-center gap-4">
        <Link
          to="/record"
          className="inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-6 py-3 text-sm font-semibold text-cream-50 shadow-sm hover:bg-terracotta-600"
        >
          Preserve a Recipe <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/vault"
          className="inline-flex items-center gap-2 text-sm font-semibold text-tamarind-900 hover:text-terracotta-600"
        >
          <Cloud className="h-4 w-4" /> Browse Recipe Vault
        </Link>
      </div>
    </main>
  );
}
