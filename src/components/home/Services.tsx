"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig } from "@/config/site";
import { CheckCircle, MessageSquare, X } from "lucide-react";

type FormFieldConfig = {
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
};

type FormTemplateMap = Record<string, { name: string; fields: FormFieldConfig[] }>;

type PublicService = {
  id: string;
  title: string;
  formType: string;
  description: string;
  features?: string[];
};

const defaultFeaturesByFormType: Record<string, string[]> = {
  ensaio: ["Locação a combinar", "Fotos em alta resolução", "Direção de poses"],
  evento: ["Casamentos, aniversários e mais", "Entrega online protegida", "Making of (opcional)"],
  design: ["Logotipo e Paleta", "Formatos prontos para web", "Suporte pós-entrega"],
};

const fallbackServices: PublicService[] = [
  {
    id: "1",
    title: "Ensaios Fotográficos",
    formType: "ensaio",
    description: "Sessões externas direcionadas de forma leve e natural, capturando a essência real.",
    features: defaultFeaturesByFormType.ensaio,
  },
  {
    id: "2",
    title: "Cobertura de Eventos",
    formType: "evento",
    description: "Fotografia documental de toda a celebração, eternizando os momentos mais importantes.",
    features: defaultFeaturesByFormType.evento,
  },
  {
    id: "3",
    title: "Identidade Visual & Design",
    formType: "design",
    description: "Criação de marcas completas para destacar e elevar o nível do seu negócio.",
    features: defaultFeaturesByFormType.design,
  },
];

const fallbackTemplatesByKey: FormTemplateMap = {
  ensaio: {
    name: "Formulário de Ensaio",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "Data", type: "date", required: false },
      { label: "E-mail", type: "email", required: true },
      { label: "Observação Importante", type: "textarea", required: true },
      {
        label: "Escolha seu ensaio",
        type: "select",
        required: true,
        options: ["Gestante", "Casal", "Individual", "Outros"],
      },
      { label: "WhatsApp", type: "tel", required: false },
    ],
  },
  evento: {
    name: "Formulário de Evento",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "Data", type: "date", required: false },
      { label: "WhatsApp", type: "tel", required: false },
      { label: "Tipo do evento", type: "text", required: true },
      { label: "Informações Importantes", type: "textarea", required: false },
    ],
  },
  design: {
    name: "Formulário de Design",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "E-mail", type: "email", required: true },
      { label: "WhatsApp", type: "tel", required: false },
      { label: "Detalhes do Projeto", type: "textarea", required: false },
    ],
  },
};

export function Services() {
  const [services, setServices] = useState<PublicService[]>(fallbackServices);
  const [hasLoadedServices, setHasLoadedServices] = useState(false);
  const [templatesMap, setTemplatesMap] = useState<FormTemplateMap>(fallbackTemplatesByKey);
  const [whatsappNumber, setWhatsappNumber] = useState(
    String(siteConfig.whatsapp || "").replace(/\D/g, "")
  );

  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<PublicService | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/services", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setHasLoadedServices(true);
        if (data.length > 0) {
          setServices(
            data.map((item: any) => ({
              id: String(item.id),
              title: item.title,
              formType: item.formType || "ensaio",
              description: item.description,
              features:
                Array.isArray(item.features) && item.features.length > 0
                  ? item.features
                  : defaultFeaturesByFormType[item.formType] || defaultFeaturesByFormType.ensaio,
            }))
          );
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar serviços:", error);
      });

    fetch("/api/form-templates", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const mapped: FormTemplateMap = { ...fallbackTemplatesByKey };
        for (const item of data) {
          if (item?.key && Array.isArray(item?.fields)) {
            mapped[item.key] = {
              name: item.name || item.key,
              fields: item.fields,
            };
          }
        }
        setTemplatesMap(mapped);
      })
      .catch((error) => {
        console.error("Erro ao carregar modelos de formulário:", error);
      });

    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.whatsapp) return;
        const cleaned = String(data.whatsapp).replace(/\D/g, "");
        if (cleaned) {
          setWhatsappNumber(cleaned);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar WhatsApp das configurações:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const getActiveFields = (service: PublicService | null): FormFieldConfig[] => {
    if (!service) return [];
    const matched = templatesMap[service.formType];
    if (matched && Array.isArray(matched.fields) && matched.fields.length > 0) {
      return matched.fields;
    }
    return fallbackTemplatesByKey.ensaio.fields;
  };

  const openModal = (service: PublicService) => {
    const fields = getActiveFields(service);
    const initialAnswers: Record<string, string> = {};
    fields.forEach((field, idx) => {
      const key = `${idx}_${field.label}`;
      initialAnswers[key] =
        field.type === "select" && field.options && field.options.length > 0
          ? field.options[0]
          : "";
    });
    setAnswers(initialAnswers);
    setSelectedService(service);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setSelectedService(null);
    setAnswers({});
    setIsSubmitting(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || isSubmitting) return;

    setIsSubmitting(true);
    const fields = getActiveFields(selectedService);

    const formattedAnswers = fields.map((field, idx) => {
      const key = `${idx}_${field.label}`;
      return {
        label: field.label,
        value: (answers[key] || "").trim(),
      };
    });

    const lines = formattedAnswers
      .filter((item) => item.value)
      .map((item) => `*${item.label}:* ${item.value}`)
      .join("\n");

    const textMessage = `Olá! Gostaria de orçamento para *${selectedService.title}*.\n\n${lines}`;
    const cleanWhatsappNumber = whatsappNumber || String(siteConfig.whatsapp || "").replace(/\D/g, "");
    const encodedMessage = encodeURIComponent(textMessage);
    const whatsappUrl = cleanWhatsappNumber
      ? `https://wa.me/${cleanWhatsappNumber}?text=${encodedMessage}`
      : `https://wa.me/?text=${encodedMessage}`;

    // Dispara o e-mail em background sem bloquear a abertura do WhatsApp
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        serviceTitle: selectedService.title,
        formType: selectedService.formType,
        answers: formattedAnswers,
      }),
    }).catch((error) => {
      console.error("Erro ao disparar e-mail de orçamento:", error);
    });

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    closeModal();
  };

  const visibleServices = hasLoadedServices ? services : fallbackServices;
  const activeFields = getActiveFields(selectedService);

  return (
    <section id="servicos" className="py-24 bg-neutral-100 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4 tracking-tight">
            Serviços & Soluções
          </h2>
          <p className="text-neutral-600 max-w-2xl mx-auto text-lg">
            Pacotes pensados sob medida para eternizar momentos ou elevar o nível visual do seu negócio.
          </p>
        </motion.div>

        {visibleServices.length === 0 ? (
          <div className="text-center py-12 text-neutral-500">
            Nenhum serviço disponível no momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {visibleServices.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between border border-neutral-200/60"
              >
                <div>
                  <h3 className="text-2xl font-bold text-neutral-900 mb-4">{service.title}</h3>
                  <p className="text-neutral-600 mb-6 leading-relaxed">{service.description}</p>
                  <ul className="space-y-3 mb-8">
                    {(service.features || defaultFeaturesByFormType.ensaio).map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-neutral-700 text-sm">
                        <CheckCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => openModal(service)}
                  className="w-full py-3 px-4 bg-primary hover:bg-accent text-secondary hover:text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  Solicitar Orçamento
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isOpen && selectedService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm overflow-y-auto"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl z-10 border border-neutral-100 max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-accent transition-colors bg-neutral-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-2xl font-bold text-neutral-900 mb-6 border-b pb-4">
                {selectedService.title}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                {activeFields.map((field, idx) => {
                  const key = `${idx}_${field.label}`;
                  const value = answers[key] ?? "";
                  const isRequired = field.required !== false;

                  if (field.type === "textarea") {
                    return (
                      <div key={key}>
                        <label className="block text-sm font-semibold text-neutral-800 mb-1">
                          {field.label} {isRequired ? "*" : ""}
                        </label>
                        <textarea
                          required={isRequired}
                          rows={3}
                          value={value}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent focus:outline-none resize-none transition-all"
                        />
                      </div>
                    );
                  }

                  if (field.type === "select") {
                    const options =
                      field.options && field.options.length > 0
                        ? field.options
                        : ["Opção 1", "Opção 2"];

                    return (
                      <div key={key}>
                        <label className="block text-sm font-semibold text-neutral-800 mb-2">
                          {field.label} {isRequired ? "*" : ""}
                        </label>
                        <div className="space-y-2">
                          {options.map((op) => (
                            <label
                              key={op}
                              className="flex items-center gap-2 cursor-pointer text-sm text-neutral-700"
                            >
                              <input
                                type="radio"
                                name={`field_${idx}`}
                                value={op}
                                checked={value === op}
                                required={isRequired}
                                onChange={(e) =>
                                  setAnswers((prev) => ({ ...prev, [key]: e.target.value }))
                                }
                                className="text-accent focus:ring-accent"
                              />
                              {op}
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  const inputType =
                    field.type === "email" ||
                    field.type === "tel" ||
                    field.type === "number" ||
                    field.type === "date"
                      ? field.type
                      : "text";

                  return (
                    <div key={key}>
                      <label className="block text-sm font-semibold text-neutral-800 mb-1">
                        {field.label} {isRequired ? "*" : ""}
                      </label>
                      <input
                        type={inputType}
                        required={isRequired}
                        value={value}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                        placeholder={`Preencha ${field.label.toLowerCase()}`}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent focus:outline-none transition-all"
                      />
                    </div>
                  );
                })}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-6 py-3 bg-accent hover:bg-opacity-90 text-white font-bold tracking-wide rounded-lg transition-all shadow-md uppercase text-sm disabled:opacity-50"
                >
                  {isSubmitting ? "Enviando..." : "Enviar"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}