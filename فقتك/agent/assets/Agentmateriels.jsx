import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MdDesktopWindows, MdWarning } from "react-icons/md";
import { agentAPI } from "../../../services/api";
import {
  StatusBadge, InfoRow,
  LoadingSpinner, EmptyState,
  PageHeader, SearchBar,
} from "./assetsHelpers";

export default function AgentMateriels() {
  const { t } = useTranslation();
  
  const [materiels, setMateriels] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await agentAPI.getMyMateriels();
      setMateriels(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = search
    ? materiels.filter(m =>
        ["nom", "marque", "numeroSerie"].some(f =>
          m[f]?.toString().toLowerCase().includes(search.toLowerCase())
        )
      )
    : materiels;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          subtitle={t("pages.agentmateriels.materiels_qui_vous_sont_assignes")}
          onRefresh={fetchData}
        />
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <SearchBar value={search} onChange={setSearch} />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<MdDesktopWindows />} title={t("ui.empty.hwAssigned")} subtitle={t("ui.messages.contactAdmin")} />
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "14px",
          }}>
            {filtered.map((mat, i) => (
              <motion.div
                key={mat.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                style={{
                  background: "linear-gradient(145deg, #ffffff, #f4faf7)",
                  border: "1px solid rgba(14,159,110,0.15)",
                  borderRadius: "14px", padding: "20px",
                  transition: "all 0.2s",
                  boxShadow: "0 2px 8px rgba(14,159,110,0.05)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(14,159,110,0.35)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(14,159,110,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(14,159,110,0.15)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(14,159,110,0.05)";
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                  <div style={{
                    width: "44px", height: "44px", borderRadius: "12px",
                    background: "rgba(14,159,110,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <MdDesktopWindows style={{ fontSize: "24px", color: "#0e9f6e" }} />
                  </div>
                  <StatusBadge status={mat.status} />
                </div>

                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3c2e", marginBottom: "4px" }}>
                  {mat.nom}
                </h3>
                <p style={{ fontSize: "12px", color: "#2d6a4f", marginBottom: "12px" }}>
                  {mat.marque} {mat.modele && `· ${mat.modele}`}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <InfoRow label={t("ui.labels.serialShort")}     value={mat.numeroSerie} />
                  <InfoRow label={t("ui.labels.type")}          value={mat.type} />
                  {mat.localisationBatiment && (
                    <InfoRow label={t("ui.labels.location")} value={mat.localisationBatiment} />
                  )}
                  {mat.dateGarantie && (
                    <InfoRow
                      label={t("ui.labels.warranty")}
                      value={new Date(mat.dateGarantie).toLocaleDateString("fr-FR")}
                      warning={new Date(mat.dateGarantie) < new Date()}
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}