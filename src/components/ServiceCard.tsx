import Link from "next/link";
import Image from "next/image";
import { Clock, ArrowRight } from "lucide-react";
import type { Service } from "@/types";

interface ServiceCardProps {
  service: Service;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative h-52 w-full bg-stone-100 overflow-hidden">
        <Image
          src={
            service.image ||
            "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80"
          }
          alt={service.serviceName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium bg-white/90 backdrop-blur-sm text-stone-800 shadow-sm">
          {service.category}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-serif text-lg font-semibold text-stone-900 group-hover:text-amber-700 transition">
            {service.serviceName}
          </h3>
          <span className="text-lg font-bold text-stone-900 shrink-0">
            ${service.price}
          </span>
        </div>

        <p className="text-sm text-stone-600 line-clamp-2 mb-4 flex-1">
          {service.description}
        </p>

        <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            {service.duration} mins
          </span>

          <Link
            href={`/services/${service._id}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:text-stone-900 transition"
          >
            View &amp; Book
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
