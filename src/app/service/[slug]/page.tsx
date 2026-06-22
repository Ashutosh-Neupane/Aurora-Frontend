import { notFound } from "next/navigation";
import ServiceHero from "@/components/service/ServiceHero";
import TaskList from "@/components/service/TaskList";
import ServiceSidebar from "@/components/service/ServiceSidebar";
import AddToCartButton from "@/components/cart/AddToCartButton";
import {
  AuroraServiceDetail,
  getAuroraService,
  getAuroraServices,
} from "@/lib/aurora-services";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return [];
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = (await getAuroraService(slug)) as AuroraServiceDetail | null;
  const relatedServices = await getAuroraServices();

  if (!service) {
    notFound();
  }

  const servicePrice = service.price ?? 0;

  return (
    <div className="min-h-screen bg-gray-50 mt-20">
      <ServiceHero
        serviceName={service.service_name}
        introduction={service.introduction ?? ""}
        image={service.image}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main Content */}
          <div className="lg:w-2/3">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">
              {service.service_name}
            </h2>

            <div className="mb-8 flex flex-wrap items-center gap-4">
              <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
                From ${servicePrice.toFixed(2)} / {service.uom || "Sq Meter"}
              </span>
              <AddToCartButton
                itemCode={service.slug}
                label="Add Service to Cart"
                className="bg-[#018D43] text-white hover:bg-[#007436]"
              />
            </div>

            <p className="text-gray-600 mb-12">
              {service.why_choose_us?.description}
            </p>

            <TaskList
              tasks={service.whats_included}
              included_description={(service as any).included_description ?? ""}
            />

            {/* Highlights Section */}
            {service.why_choose_us?.highlights && service.why_choose_us.highlights.length > 0 && (
            <div className="mt-12 bg-white rounded-lg p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Why Choose Us
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {service.why_choose_us.highlights.map((highlight) => (
                  <div key={highlight} className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5 text-green-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-gray-700">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Service Area Section */}
            {service.service_area && (
            <div className="mt-12 bg-white rounded-lg p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Service Area
              </h3>
              <p className="text-gray-600 mb-4">
                We proudly serve {service.service_area.region} with coverage in{" "}
                {service.service_area.suburbs_count}+ suburbs
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {service.service_area.covered_areas.map((area) => (
                  <div key={area} className="text-gray-700">
                    • {area}
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* FAQ Section */}
            {service.faq && service.faq.length > 0 && (
            <div className="mt-12 bg-white rounded-lg p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Frequently Asked Questions
              </h3>
              <div className="space-y-6">
                {service.faq.map((item) => (
                  <div
                    key={item.question}
                    className="border-b border-gray-200 pb-6"
                  >
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      {item.question}
                    </h4>
                    <p className="text-gray-600">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>

          {/* Sidebar */}
          <ServiceSidebar
            contact={service.contact ?? { phone: "", email: "", website: "", note: "" }}
            region={service.service_area?.region ?? ""}
            currentService={service.slug}
            services={relatedServices}
          />
        </div>
      </div>
    </div>
  );
}
