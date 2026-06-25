// ─────────────────────────────────────────────
// AdminMateriels.jsx  (thème clair)
// ─────────────────────────────────────────────
import { useState, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { MdComputer } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { adminAPI } from "../../../services/api";
import {
  StatusBadge, FieldInput, ModalWrapper, ErrorBox, ModalButtons,
  DataTable, PageHeader, SearchBar, TableCard, spinStyle,
} from "./assetsShared";

// ─────────────────────────────────────────────
// CSS — thème clair
// ─────────────────────────────────────────────
const componentStyles = `
  .mat-input {
    width: 100%;
    background: #f4faf7;
    border: 1.5px solid rgba(14,159,110,0.2);
    border-radius: 10px;
    padding: 11px 14px;
    color: #1a3c2e;
    font-size: 14px;
    outline: none;
    box-sizing: border-box;
    transition: border-color 0.15s ease;
    color-scheme: light;
  }
  .mat-input:focus {
    border-color: #0e9f6e;
  }
  .mat-input-error {
    border-color: rgba(181,0,31,0.4) !important;
  }
  .mat-input-error:focus {
    border-color: #b5001f !important;
  }
  .mat-select {
    width: 100%;
    background: #f4faf7;
    border: 1.5px solid rgba(14,159,110,0.2);
    border-radius: 10px;
    padding: 11px 14px;
    color: #1a3c2e;
    font-size: 14px;
    outline: none;
    cursor: pointer;
    transition: border-color 0.15s ease;
  }
  .mat-select:focus {
    border-color: #0e9f6e;
  }
`;

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const TYPE_OPTIONS = [
  { value: "PC",           label: "PC"           },
  { value: "Laptop",       label: "Laptop"       },
  { value: "Imprimante",   label: "Imprimante"   },
  { value: "Scanner",      label: "Scanner"      },
  { value: "Serveur",      label: "Serveur"      },
  { value: "Routeur",      label: "Routeur"      },
  { value: "Switch",       label: "Switch"       },
  { value: "Téléphone IP", label: "Téléphone IP" },
  { value: "Écran",        label: "Écran"        },
  { value: "Clavier",      label: "Clavier"      },
  { value: "Souris",       label: "Souris"       },
  { value: "Projecteur",   label: "Projecteur"   },
  { value: "Tablette",     label: "Tablette"     },
  { value: "NAS",          label: "NAS"          },
  { value: "Onduleur",     label: "Onduleur"     },
  { value: "AUTRE",        label: "Autre..."     },
];

const KNOWN_VALUES  = new Set(TYPE_OPTIONS.filter((o) => o.value !== "AUTRE").map((o) => o.value));
const SEARCH_FIELDS = ["nom", "marque", "numeroSerie", "type"];

// ─────────────────────────────────────────────
// DTO MAPPERS
// ─────────────────────────────────────────────
const itemToForm = (item = {}) => ({
  nom:             item.nom             ?? "",
  numeroSerie:     item.numeroSerie     ?? "",
  marque:          item.marque          ?? "",
  modele:          item.modele          ?? "",
  type:            item.type            ?? "",
  dateAcquisition: item.dateAcquisition ?? "",
  dateGarantie:    item.dateGarantie    ?? "",
  assigneAId:      item.assigneAId ? String(item.assigneAId) : "",
});

const formToPayload = (form) => ({
  ...form,
  assigneAId:      form.assigneAId      ? Number(form.assigneAId) : null,
  dateAcquisition: form.dateAcquisition || null,
  dateGarantie:    form.dateGarantie    || null,
});

const EMPTY_FORM = itemToForm();

// ─────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────
const validate = (form) => {
  if (!form.nom?.trim())         return "Le nom est obligatoire.";
  if (!form.numeroSerie?.trim()) return "Le numéro de série est obligatoire.";
  if (!form.marque?.trim())      return "La marque est obligatoire.";
  if (!form.type?.trim() || form.type === "AUTRE") return "Veuillez préciser le type.";
  if (form.dateAcquisition) {
    const d = new Date(form.dateAcquisition);
    if (isNaN(d.getTime()) || d.getFullYear() < 1900 || d.getFullYear() > 2100)
      return "Date d'acquisition invalide.";
  }
  if (form.dateGarantie) {
    const d = new Date(form.dateGarantie);
    if (isNaN(d.getTime()) || d.getFullYear() < 1900 || d.getFullYear() > 2100)
      return "Date de garantie invalide.";
  }
  if (form.dateAcquisition && form.dateGarantie) {
    if (new Date(form.dateGarantie) <= new Date(form.dateAcquisition))
      return "La date de garantie doit être après la date d'acquisition.";
  }
  return null;
};

// ─────────────────────────────────────────────
// HOOK — data fetching
// ─────────────────────────────────────────────
function useMateriels() {
  const [materiels,  setMateriels]  = useState([]);
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const fetchAll = useCallback(async (signal) => {
    setLoading(true); setFetchError(null);
    try {
      const [matRes, usersRes] = await Promise.all([
        adminAPI.getAllMateriels({ signal }),
        adminAPI.getAllUsers({ signal }),
      ]);
      setMateriels(matRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
      console.error("useMateriels:", err);
      setFetchError("Impossible de charger les données. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchAll(controller.signal);
    return () => controller.abort();
  }, [fetchAll]);

  const refetch = useCallback(() => {
    const controller = new AbortController();
    fetchAll(controller.signal);
  }, [fetchAll]);

  return { materiels, users, loading, fetchError, refetch };
}

// ─────────────────────────────────────────────
// HOOK — form submit
// ─────────────────────────────────────────────
function useMaterielSubmit({ apiCall, onSave }) {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleSubmit = async (e, form) => {
    e.preventDefault();
    const err = validate(form);
    if (err) { setError(err); return; }
    setLoading(true); setError("");
    try {
      await apiCall(formToPayload(form));
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, handleSubmit };
}

// ─────────────────────────────────────────────
// DATE INPUT
// ─────────────────────────────────────────────
function DateInput({ label, value, onChange, min, max }) {
  return (
    <div style={{ marginBottom: "14px" }}>
      <label style={{
        display: "block", fontSize: "12px", fontWeight: "600",
        color: "#6b9e85", marginBottom: "6px",
        textTransform: "uppercase", letterSpacing: "0.5px",
      }}>
        {label}
      </label>
      <input
        type="date"
        className="mat-input"
        value={value || ""}
        min={min || "1900-01-01"}
        max={max || "2100-12-31"}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

// ─────────────────────────────────────────────
// TYPE SELECTOR
// ─────────────────────────────────────────────
function TypeSelector({ value, onChange }) {
  const isCustom    = Boolean(value) && value !== "AUTRE" && !KNOWN_VALUES.has(value);
  const selectValue = isCustom ? "AUTRE" : (value ?? "");
  const customText  = isCustom ? value : "";
  const showCustom  = isCustom || selectValue === "AUTRE";

  return (
    <div style={{ marginBottom: "14px" }}>
      <label style={{
        display: "block", fontSize: "12px", fontWeight: "600",
        color: "#6b9e85", marginBottom: "6px",
        textTransform: "uppercase", letterSpacing: "0.5px",
      }}>
        Type
      </label>
      <select
        className="mat-select"
        value={selectValue}
        onChange={(e) => onChange(e.target.value === "AUTRE" ? "AUTRE" : e.target.value)}
        style={{ marginBottom: showCustom ? "8px" : "0" }}
      >
        <option value="">– Sélectionner –</option>
        {TYPE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {showCustom && (
        <>
          <input
            type="text"
            className={`mat-input${!customText.trim() ? " mat-input-error" : ""}`}
            value={customText}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Préciser le type..."
            autoFocus
          />
          {!customText.trim() && (
            <p style={{ fontSize: "11px", color: "#b5001f", margin: "4px 0 0 4px" }}>
              Veuillez préciser le type.
            </p>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// FETCH ERROR BANNER
// ─────────────────────────────────────────────
function FetchErrorBanner({ message, onRetry }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "12px",
      padding: "14px 18px", marginBottom: "16px",
      background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)",
      borderRadius: "10px", color: "#ef4444", fontSize: "13px",
    }}>
      <span style={{ fontSize: "16px" }}>⚠</span>
      <span style={{ flex: 1 }}>{message}</span>
      <button
        onClick={onRetry}
        style={{
          background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
          borderRadius: "7px", color: "#ef4444",
          fontSize: "12px", fontWeight: "600",
          padding: "5px 14px", cursor: "pointer", whiteSpace: "nowrap",
        }}
      >
        Réessayer
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────
// CONFIRM MODAL
// ─────────────────────────────────────────────
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(26,60,46,0.35)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        background: "#ffffff",
        border: "1.5px solid rgba(239,68,68,0.2)",
        borderRadius: "16px", padding: "28px 32px",
        maxWidth: "380px", width: "90%",
        boxShadow: "0 20px 60px rgba(14,159,110,0.15)",
      }}>
        <p style={{ color: "#1a3c2e", fontSize: "15px", marginBottom: "24px", lineHeight: "1.6" }}>
          {message}
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
          <button
            onClick={onCancel}
            style={{
              background: "rgba(14,159,110,0.07)", border: "1px solid rgba(14,159,110,0.2)",
              borderRadius: "8px", color: "#6b9e85",
              fontSize: "13px", padding: "8px 18px", cursor: "pointer",
            }}
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            style={{
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
              borderRadius: "8px", color: "#ef4444",
              fontSize: "13px", fontWeight: "600",
              padding: "8px 18px", cursor: "pointer",
            }}
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SHARED FORM BODY
// ─────────────────────────────────────────────
function MaterielFormBody({ form, setForm, loading, error, onClose, submitLabel, hint, users = [] }) {
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));

  const userOptions = useMemo(() => [
    { value: "", label: "— Aucun agent —" },
    ...users.map((u) => ({ value: String(u.id), label: `${u.username} (${u.role})` })),
  ], [users]);

  return (
    <>
      {error && <ErrorBox message={error} />}

      <p style={{
        fontSize: "12px", color: "#6b9e85",
        marginBottom: "18px", lineHeight: "1.6",
        padding: "8px 12px",
        background: "rgba(14,159,110,0.05)",
        borderLeft: "3px solid rgba(14,159,110,0.3)",
        borderRadius: "0 6px 6px 0",
      }}>
        {hint}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FieldInput label="Nom"             value={form.nom}         onChange={set("nom")}         placeholder="PC Dell Bureau 12" />
        <FieldInput label="Numéro de série" value={form.numeroSerie} onChange={set("numeroSerie")} placeholder="SN-XXXX-YYYY"     />
        <FieldInput label="Marque"          value={form.marque}      onChange={set("marque")}      placeholder="Dell"              />
        <FieldInput label="Modèle"          value={form.modele}      onChange={set("modele")}      placeholder="Inspiron 15"       />
      </div>

      <TypeSelector value={form.type} onChange={set("type")} />

      <FieldInput
        label="Assigné à (optionnel)"
        value={form.assigneAId}
        onChange={set("assigneAId")}
        options={userOptions}
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <DateInput
          label="Date d'acquisition"
          value={form.dateAcquisition}
          max={form.dateGarantie || undefined}
          onChange={(v) => {
            set("dateAcquisition")(v);
            if (form.dateGarantie && v && form.dateGarantie <= v) set("dateGarantie")("");
          }}
        />
        <DateInput
          label="Date de garantie"
          value={form.dateGarantie}
          min={form.dateAcquisition || undefined}
          onChange={set("dateGarantie")}
        />
      </div>

      <ModalButtons onClose={onClose} loading={loading} label={submitLabel} />
    </>
  );
}

// ─────────────────────────────────────────────
// CREATE MODAL
// ─────────────────────────────────────────────
function CreateMaterielModal({ onClose, onSave, users = [] }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const { loading, error, handleSubmit } = useMaterielSubmit({
    apiCall: (payload) => adminAPI.createMateriel(payload),
    onSave,
  });
  return (
    <ModalWrapper onClose={onClose} title="Nouveau matériel" wide>
      <form onSubmit={(e) => handleSubmit(e, form)}>
        <MaterielFormBody
          form={form} setForm={setForm}
          loading={loading} error={error}
          onClose={onClose} submitLabel="Créer"
          users={users}
          hint="Renseignez les informations de base. L'affectation et la localisation se gèrent depuis la fiche du matériel."
        />
      </form>
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// EDIT MODAL
// ─────────────────────────────────────────────
function EditMaterielModal({ item, onClose, onSave, users = [] }) {
  const [form, setForm] = useState(() => itemToForm(item));
  const { loading, error, handleSubmit } = useMaterielSubmit({
    apiCall: (payload) => adminAPI.updateMateriel(item.id, payload),
    onSave,
  });
  return (
    <ModalWrapper onClose={onClose} title="Modifier matériel" wide>
      <form onSubmit={(e) => handleSubmit(e, form)}>
        <MaterielFormBody
          form={form} setForm={setForm}
          loading={loading} error={error}
          onClose={onClose} submitLabel="Modifier"
          users={users}
          hint="Modification des informations de base. Pour l'affectation, ouvrez la fiche complète."
        />
      </form>
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// TABLE COLUMNS
// ─────────────────────────────────────────────
const buildColumns = (onOpenDetail) => [
  {
    key: "nom", label: "Matériel", width: "2fr",
    render: (v, item) => (
      <div>
        <p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3c2e" }}>{v}</p>
        <p style={{ fontSize: "11px", color: "#6b9e85" }}>{item.marque} · {item.numeroSerie}</p>
      </div>
    ),
  },
  {
    key: "type", label: "Type", width: "1fr",
    render: (v) => (
      <span style={{
        fontSize: "12px", color: "#0e9f6e",
        background: "rgba(14,159,110,0.08)",
        padding: "3px 8px", borderRadius: "6px", fontWeight: "600",
      }}>
        {v || "—"}
      </span>
    ),
  },
  { key: "status", label: "Statut", width: "1.5fr", render: (v) => <StatusBadge status={v} /> },
  {
    key: "assigneAUsername", label: "Assigné à", width: "1.5fr",
    render: (v) => <span style={{ fontSize: "13px", color: "#000000" }}>{v || "—"}</span>,
  },
  {
    key: "_detail", label: "", width: "80px",
    render: (_, item) => (
      <button
        onClick={(e) => { e.stopPropagation(); onOpenDetail(item); }}
        style={{
          background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
          borderRadius: "8px", color: "#0e9f6e",
          fontSize: "11px", fontWeight: "700",
          padding: "4px 10px", cursor: "pointer", whiteSpace: "nowrap",
        }}
      >
        Fiche
      </button>
    ),
  },
];

// ─────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────
export default function AdminMateriels() {
  const navigate = useNavigate();
  const { materiels, users, loading, fetchError, refetch } = useMateriels();

  const [search,       setSearch]       = useState("");
  const [createModal,  setCreateModal]  = useState(false);
  const [editItem,     setEditItem]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return materiels;
    const q = search.toLowerCase();
    return materiels.filter((m) =>
      SEARCH_FIELDS.some((f) => m[f]?.toString().toLowerCase().includes(q))
    );
  }, [materiels, search]);

  const columns = useMemo(
    () => buildColumns((item) => navigate(`/admin/assets/materiels/${item.id}`)),
    [navigate]
  );

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await adminAPI.deleteMateriel(deleteTarget.id);
      refetch();
    } catch (err) {
      console.error("delete:", err);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <style>{spinStyle}</style>
      <style>{componentStyles}</style>

      <PageHeader
        subtitle="Gestion des équipements informatiques"
        icon={MdComputer} accentColor="#0e9f6e"
        onAdd={() => setCreateModal(true)}
        onRefresh={refetch} addLabel="Ajouter Matériel"
      />

      {fetchError && <FetchErrorBanner message={fetchError} onRetry={refetch} />}

      <SearchBar value={search} onChange={setSearch} placeholder="Rechercher par nom, marque, numéro de série..." />

      <TableCard>
        <DataTable
          columns={columns} data={filtered} loading={loading}
          onEdit={(item) => setEditItem(item)}
          onDelete={(item) => setDeleteTarget(item)}
        />
      </TableCard>

      {deleteTarget && (
        <ConfirmModal
          message={`Supprimer le matériel "${deleteTarget.nom}" ? Cette action est irréversible.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <AnimatePresence>
        {createModal && (
          <CreateMaterielModal
            key="create"
            onClose={() => setCreateModal(false)}
            onSave={() => { setCreateModal(false); refetch(); }}
            users={users}
          />
        )}
        {editItem && (
          <EditMaterielModal
            key={`edit-${editItem.id}`}
            item={editItem}
            onClose={() => setEditItem(null)}
            onSave={() => { setEditItem(null); refetch(); }}
            users={users}
          />
        )}
      </AnimatePresence>
    </>
  );
}