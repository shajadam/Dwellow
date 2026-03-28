"use client";

import Image from "next/image";
import { useState } from "react";

export default function PropertyGallery({ images }: { images: string[] }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-[16/9] bg-mint-50 rounded-lg overflow-hidden">
        <Image
          src={images[active]}
          alt="Property"
          fill
          className="object-cover"
          priority
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative w-20 h-14 rounded-md overflow-hidden flex-shrink-0 border-2 transition-colors ${
                active === i ? "border-mint-500" : "border-transparent"
              }`}
            >
              <Image src={img} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
