"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Edit2, X, List } from "lucide-react";

type FormField = {
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
};

type FormTemplateItem = {
  name: string;
  fields: FormField[];
};

export function FormsManager({
  formTemplates,
  setFormTemplates,
}: {
  formTemplates: Record<string, FormTemplateItem>;
  setFormTemplates: (next: Record<string, FormTemplateItem>) => void;
}) {
  const [editingFormKey, setEditingFormKey] = useState<string | null>(null);
  const [isCreatingForm, setIsCreatingForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newFormName, setNewFormName] = useState("");
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("text");
  const [newFieldOptions, setNewFieldOptions] = useState("");

  const syncTemplatesFromDb = async () => {
    try {
      const res = await fetch("/api/admin/form-templates", { cache: "no-store" });
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        const mapped: Record<string, FormTemplateItem> = {};
        for (const row of rows) {
          mapped[row.key] = {
            name: row.name,
            fields: Array.isArray(row.fields) ? row.fields : [],
          };
        }
        setFormTemplates(mapped);
      }
    } catch (error) {
      console.error("Erro ao sincronizar modelos de formulário:", error);
    }
  };

  useEffect(() => {
    syncTemplatesFromDb();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistTemplate = async (key: string, templateData: FormTemplateItem, isNew = false) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/form-templates", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key,
          name: templateData.name,
          fields: templateData.fields,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Erro ao salvar modelo no banco.");
        return false;
      }
      return true;
    } catch (error) {
      console.error("Erro ao persistir modelo:", error);
      alert("Erro de conexão ao salvar formulário.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateFormTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormName.trim() || isSaving) return;

    const newKey = "custom_" + Date.now();
    const newTemplate: FormTemplateItem = {
      name: newFormName.trim(),
      fields: [
        { label: "Nome", type: "text", required: true },
        { label: "WhatsApp", type: "tel", required: false },
      ],
    };

    const ok = await persistTemplate(newKey, newTemplate, true);
    if (!ok) return;

    setFormTemplates({
      ...formTemplates,
      [newKey]: newTemplate,
    });
    setNewFormName("");
    setIsCreatingForm(false);
    setEditingFormKey(newKey);
  };

  const handleAddField = async (formKey: string) => {
    if (!newFieldName.trim() || isSaving) return;
    const currentTemplate = formTemplates[formKey];
    if (!currentTemplate) return;

    const newField: FormField = {
      label: newFieldName.trim(),
      type: newFieldType,
      required: true,
    };

    if (newFieldType === "select") {
      const optionsArray = newFieldOptions
        .split(",")
        .map((opt) => opt.trim())
        .filter(Boolean);
      if (optionsArray.length === 0) {
        alert("Adicione opções separadas por vírgula.");
        return;
      }
      newField.options = optionsArray;
    }

    const updatedTemplate: FormTemplateItem = {
      ...currentTemplate,
      fields: [...currentTemplate.fields, newField],
    };

    const ok = await persistTemplate(formKey, updatedTemplate, false);
    if (!ok) return;

    setFormTemplates({
      ...formTemplates,
      [formKey]: updatedTemplate,
    });
    setNewFieldName("");
    setNewFieldType("text");
    setNewFieldOptions("");
  };

  const handleRemoveField = async (formKey: string, fieldIndex: number) => {
    if (isSaving) return;
    const currentTemplate = formTemplates[formKey];
    if (!currentTemplate) return;

    const updatedTemplate: FormTemplateItem = {
      ...currentTemplate,
      fields: currentTemplate.fields.filter((_, i) => i !== fieldIndex),
    };

    const ok = await persistTemplate(formKey, updatedTemplate, false);
    if (!ok) return;

    setFormTemplates({
      ...formTemplates,
      [formKey]: updatedTemplate,
    });
  };

  const handleRemoveFormTemplate = async (formKey: string) => {
    if (["ensaio", "evento", "design"].includes(formKey)) {
      alert("Modelos pre-setados não podem ser excluídos.");
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    try {
      const res = await fetch(
        `/api/admin/form-templates?key=${encodeURIComponent(formKey)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data?.error || "Erro ao excluir modelo.");
        return;
      }

      const updated = { ...formTemplates };
      delete updated[formKey];
      setFormTemplates(updated);
      if (editingFormKey === formKey) {
        setEditingFormKey(null);
      }
    } catch (error) {
      console.error("Erro ao excluir modelo:", error);
      alert("Erro de conexão ao excluir formulário.");
    } finally {
      setIsSaving(false);
    }
  };

  const translateType = (type: string) => {
    const types: Record<string, string> = {
      text: "Texto Curto",
      textarea: "Texto Longo",
      email: "E-mail",
      tel: "Telefone",
      number: "Número",
      date: "Data",
      select: "Seleção Múltipla",
    };
    return types[type] || type;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <div className="flex justify-between items-center mb-6 border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-primary">Modelos de Formulários</h3>
            <p className="text-sm text-neutral-500">Configure as perguntas e os tipos de dados exigidos.</p>
          </div>
          <button
            onClick={() => setIsCreatingForm(true)}
            disabled={isSaving}
            className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90 font-semibold shadow-sm text-sm disabled:opacity-50"
          >
            <Plus size={16} /> Criar Novo Formulário
          </button>
        </div>

        {isCreatingForm && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleCreateFormTemplate}
            className="bg-neutral-50 border border-neutral-300 rounded-xl p-4 mb-8 flex flex-col sm:flex-row items-end gap-4 max-w-xl"
          >
            <div className="flex-1 w-full">
              <label className="text-xs font-bold text-neutral-600 uppercase mb-1 block">
                Nome do Novo Formulário
              </label>
              <input
                type="text"
                required
                value={newFormName}
                onChange={(e) => setNewFormName(e.target.value)}
                placeholder="Ex: Corporativo"
                className="w-full border border-neutral-300 rounded px-3 py-2 bg-white text-sm"
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                type="submit"
                disabled={isSaving}
                className="bg-primary text-white px-4 py-2 rounded font-medium text-sm disabled:opacity-50"
              >
                {isSaving ? "Salvando..." : "Criar"}
              </button>
              <button
                type="button"
                onClick={() => setIsCreatingForm(false)}
                className="px-3 py-2 text-sm text-neutral-500"
              >
                Cancelar
              </button>
            </div>
          </motion.form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(formTemplates || {}).map(([key, template]) => (
            <div
              key={key}
              className={`border rounded-xl overflow-hidden transition-all ${
                editingFormKey === key
                  ? "border-accent ring-2 ring-accent/20 shadow-md"
                  : "border-neutral-200"
              }`}
            >
              <div className="bg-neutral-50 p-4 border-b border-neutral-200 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-primary text-sm uppercase tracking-wide">
                    {template.name}
                  </h4>
                  <span className="text-[10px] text-neutral-400 font-mono">Chave: {key}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingFormKey(editingFormKey === key ? null : key)}
                    className={`p-1.5 rounded transition-colors ${
                      editingFormKey === key
                        ? "text-accent bg-accent/10"
                        : "text-neutral-400 hover:text-primary"
                    }`}
                  >
                    <Edit2 size={16} />
                  </button>
                  {!["ensaio", "evento", "design"].includes(key) && (
                    <button
                      onClick={() => handleRemoveFormTemplate(key)}
                      disabled={isSaving}
                      className="p-1.5 text-neutral-400 hover:text-red-600 transition-colors disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 bg-white">
                {editingFormKey === key ? (
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                      Perguntas Ativas:
                    </p>
                    <ul className="space-y-2">
                      {(template.fields || []).map((field, idx) => (
                        <li
                          key={idx}
                          className="flex flex-col bg-neutral-50 border border-neutral-200 px-3 py-2 rounded text-xs text-neutral-700 font-medium"
                        >
                          <div className="flex justify-between items-start">
                            <span>
                              {idx + 1}. {field.label}{" "}
                              <span className="text-[10px] text-neutral-400 bg-white border border-neutral-200 px-1 py-0.5 rounded ml-2">
                                {translateType(field.type)}
                              </span>
                            </span>
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleRemoveField(key, idx)}
                              className="text-red-400 hover:text-red-600 disabled:opacity-50"
                            >
                              <X size={14} />
                            </button>
                          </div>
                          {field.type === "select" && field.options && (
                            <span className="text-[10px] text-neutral-500 mt-1">
                              Opções: {field.options.join(", ")}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-col gap-3 pt-4 border-t border-dashed border-neutral-300">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={newFieldName}
                          onChange={(e) => setNewFieldName(e.target.value)}
                          placeholder="Nova pergunta"
                          className="flex-1 text-sm border border-neutral-300 rounded px-3 py-2"
                        />
                        <select
                          value={newFieldType}
                          onChange={(e) => setNewFieldType(e.target.value)}
                          className="w-full sm:w-auto text-sm border border-neutral-300 rounded px-3 py-2 bg-white"
                        >
                          <option value="text">Texto Curto</option>
                          <option value="textarea">Texto Longo</option>
                          <option value="email">E-mail</option>
                          <option value="tel">WhatsApp</option>
                          <option value="number">Número</option>
                          <option value="date">Data</option>
                          <option value="select">Múltipla Escolha</option>
                        </select>
                      </div>
                      {newFieldType === "select" && (
                        <input
                          type="text"
                          value={newFieldOptions}
                          onChange={(e) => setNewFieldOptions(e.target.value)}
                          placeholder="Opções separadas por vírgula (Ex: Solteiro, Casado)"
                          className="w-full text-sm border border-neutral-300 rounded px-3 py-2 bg-neutral-50"
                        />
                      )}
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleAddField(key)}
                        className="w-full bg-neutral-800 text-white px-4 py-2 rounded text-sm font-bold hover:bg-black transition-colors disabled:opacity-50"
                      >
                        {isSaving ? "Salvando..." : "Adicionar Campo"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-3">
                      Preview dos Campos:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(template.fields || []).map((field, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col text-[11px] bg-neutral-100 text-neutral-600 px-2 py-1.5 rounded border border-neutral-200 font-medium"
                        >
                          <span className="flex items-center gap-1">
                            {field.label}{" "}
                            {field.type === "select" && <List size={10} className="text-accent" />}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}