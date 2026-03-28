import Image from "next/image";
import { Builder } from "@/lib/types";

export default function BuilderCard({ builder }: { builder: Builder }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-lg p-6 hover:border-neutral-300 transition-colors">
      <div className="flex items-start gap-4">
        <div className="relative w-14 h-14 bg-mint-50 rounded-lg overflow-hidden flex-shrink-0">
          <Image
            src={builder.logo}
            alt={builder.name}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-neutral-900">
            {builder.name}
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Est. {builder.established} &middot; {builder.location}
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm text-neutral-500 leading-relaxed">
        {builder.description}
      </p>
      <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-sm text-neutral-600">
          <span className="font-semibold text-mint-700">
            {builder.projectCount}
          </span>{" "}
          projects delivered
        </span>
        <a
          href={`/properties?builder=${builder.slug}`}
          className="text-sm font-medium text-mint-600 hover:text-mint-700 transition-colors"
        >
          View properties &rarr;
        </a>
      </div>
    </div>
  );
}
