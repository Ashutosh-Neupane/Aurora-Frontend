import React from "react";
import { PinContainer } from "@/components/ui/3d-pin";
import Image from "next/image";
import Link from "next/link";
import { AuroraServiceSummary } from "@/lib/aurora-services";

interface Service {
  title: string;
  description: string;
  image: string;
  actionText: string;
  link: string;
}

interface CleaningServicesProps {
  services: AuroraServiceSummary[];
}

const CleaningServices: React.FC<CleaningServicesProps> = ({ services }) => {
  const cards: Service[] = services.map((service) => ({
    title: service.service_name,
    description: service.description,
    image: service.image,
    actionText: "Learn More",
    link: `/service/${service.slug}`,
  }));

  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-2">
          Explore Our Cleaning Services
        </h2>
        <p className="text-center text-gray-600 mb-20 max-w-2xl mx-auto">
          Professional, reliable, and efficient cleaning solutions for homes and
          businesses. At NeatNest, we ensure every space is spotless, hygienic,
          and refreshed—so you can enjoy a cleaner, healthier environment
          without the hassle.
        </p>
        {cards.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-600">
            No services are available yet. Seed data from the backend will show
            up here once it is loaded.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            {cards.map((service) => (
              <PinContainer
                key={service.title}
                title={service.title}
                containerClassName="mb-40"
              >
                <Link href={service.link}>
                  <div className="group flex h-auto w-80 flex-col overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:shadow-2xl">
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={service.image}
                        alt={service.title}
                        width={320}
                        height={320}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/20 transition-all duration-300 group-hover:bg-black/40" />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="mb-2 text-xl font-semibold text-gray-900">
                          {service.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-gray-600">
                          {service.description}
                        </p>
                      </div>
                      <button className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700">
                        {service.actionText}
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </Link>
              </PinContainer>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CleaningServices;
