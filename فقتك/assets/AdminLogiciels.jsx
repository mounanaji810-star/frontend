// ─────────────────────────────────────────────
// AdminLogiciels.jsx  (thème clair)
// ─────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "framer-motion";
import { MdBuild } from "react-icons/md";
import { adminAPI } from "../../../services/api";
import {
StatusBadge, FieldInput, ModalWrapper, ErrorBox, ModalButtons,
DataTable, PageHeader, SearchBar, TableCard, spinStyle,
} from "./assetsShared";

function LogicielModal({ item, users, onClose, onSave }) {
  const { t } = useTranslation();
  
const emptyForm = {
nom: "", version: "", editeur: "", dateLicence: "",
nombreLicences: "", status: "EN_SERVICE", assigneAId: "",
};
const [form, setForm] = useState(emptyForm);
useEffect(() => {
if (item) {
setForm({
nom: item.nom || "", version: item.version || "",
editeur: item.editeur || "", dateLicence: item.dateLicence || "",
nombreLicences: item.nombreLicences || "", status: item.status || "EN_SERVICE",
assigneAId: item.assigneAId || "",
});
} else {
setForm(emptyForm);
}
}, [item]);

const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const handleSubmit = async (e) => {
e.preventDefault();
if (!form.nom) { setError(t("pages.admindepartements.le_nom_est_obligatoire")); return; }
if (form.nombreLicences && Number(form.nombreLicences) < 1) { setError(t("pages.adminlogiciels.nombre_de_licences_invalide")); return; }
if (form.dateLicence && isNaN(new Date(form.dateLicence).getTime())) { setError(t("pages.adminlogiciels.date_invalide")); return; }
setError("");
setLoading(true);
try {
if (item?.id) { await adminAPI.updateLogiciel(item.id, form); }
else { await adminAPI.createLogiciel(form); }
onSave();
} catch (err) {
setError(err.response?.data?.message || "Erreur");
} finally {
setLoading(false);
}
};

return (
<ModalWrapper onClose={onClose} title={item?.id ? " Modifier logiciel" : " Nouveau logiciel"}>
{error && <ErrorBox message={error} />}
<form onSubmit={handleSubmit}>
<FieldInput label={t("ui.labels.name")} value={form.nom} onChange={(v) => setForm(prev => ({ ...prev, nom: v }))} placeholder="Microsoft Office" />
<FieldInput label={t("ui.labels.version")} value={form.version} onChange={(v) => setForm(prev => ({ ...prev, version: v }))} placeholder="2021" />
<FieldInput label={t("ui.labels.editor")} value={form.editeur} onChange={(v) => setForm(prev => ({ ...prev, editeur: v }))} placeholder="Microsoft" />
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
<FieldInput label={t("ui.labels.licenseDate")} value={form.dateLicence} type="date" onChange={(v) => setForm(prev => ({ ...prev, dateLicence: v }))} />
<FieldInput label={t("ui.labels.licenseCount")} value={form.nombreLicences} type="number" onChange={(v) => setForm(prev => ({ ...prev, nombreLicences: v }))} placeholder="10" />
</div>
<FieldInput
label={t("ui.labels.status")} value={form.status}
onChange={(v) => setForm(prev => ({ ...prev, status: v }))}
options={[
{ value: "EN_SERVICE", label: "En service" },
{ value: "DISPONIBLE", label: "Disponible" },
{ value: "HORS_SERVICE", label: "Hors service" },
]}
/>
<FieldInput
label={t("pages.adminlogiciels.assigner_a")} value={form.assigneAId}
onChange={(v) => setForm(prev => ({ ...prev, assigneAId: v }))}
options={users.map(u => ({ value: u.id, label: `${u.username} (${u.role})` }))}
/>
<ModalButtons onClose={onClose} loading={loading} label={item?.id ? "Modifier" : "Créer"} />
</form>
</ModalWrapper>
);
}

export default function AdminLogiciels() {
  const { t } = useTranslation();
  
const [logiciels, setLogiciels] = useState([]);
const [users, setUsers] = useState([]);
const [loading, setLoading] = useState(true);
const [search, setSearch] = useState("");
const [modal, setModal] = useState(false);
const [editItem, setEditItem] = useState(null);

useEffect(() => { fetchAll(); }, []);

const fetchAll = async () => {
setLoading(true);
try {
const [logRes, usersRes] = await Promise.all([
adminAPI.getAllLogiciels(),
adminAPI.getAllUsers(),
]);
setLogiciels(logRes.data);
setUsers(usersRes.data);
} catch (err) { console.error(err); }
finally { setLoading(false); }
};

const handleDelete = async (item) => {
if (!window.confirm("Supprimer ce logiciel?")) return;
try { await adminAPI.deleteLogiciel(item.id); fetchAll(); } catch (err) { console.error(err); }
};

const filtered = search
? logiciels.filter(l =>
["nom", "editeur", "version"].some(f =>
l[f]?.toString().toLowerCase().includes(search.toLowerCase())
)
)
: logiciels;

const columns = [
{
key: "nom", label: "Logiciel", width: "2fr",
render: (v, item) => (
<div>
<p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3c2e" }}>{v}</p>
<p style={{ fontSize: "11px", color: "#022e09" }}>{item.editeur} · v{item.version}</p>
</div>
),
},
{
key: "nombreLicences", label: "Licences", width: "1fr",
render: (v) => <span style={{ fontSize: "14px", fontWeight: "700", color: "#d97706" }}>{v || "—"}</span>,
},
{ key: "status", label: "Statut", width: "1.5fr", render: (v) => <StatusBadge status={v} /> },
{
key: "assigneAUsername", label: "Assigné à", width: "1.5fr",
render: (v) => <span style={{ fontSize: "13px", color: "#0d0d0d" }}>{v || "—"}</span>,
},
];

return (
<>
<style>{spinStyle}</style>
<PageHeader
subtitle={t("pages.adminlogiciels.gestion_des_licences_et_applicatio")}
icon={MdBuild} accentColor="#d97706"
onAdd={() => { setEditItem(null); setModal(true); }}
onRefresh={fetchAll} addLabel="Ajouter Logiciel"
/>
<SearchBar value={search} onChange={setSearch} placeholder={t("ui.search.bySoftware")} />
<TableCard>
<DataTable
columns={columns} data={filtered} loading={loading}
onEdit={(item) => { setEditItem(item); setModal(true); }}
onDelete={handleDelete}
/>
</TableCard>
<AnimatePresence>
{modal && (
<LogicielModal
item={editItem} users={users}
onClose={() => { setModal(false); setEditItem(null); }}
onSave={() => { setModal(false); setEditItem(null); fetchAll(); }}
/>
)}
</AnimatePresence>
</>
);
}