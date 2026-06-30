import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MdStorage } from "react-icons/md";
import { agentAPI } from "../../../services/api";
import {
  StatusBadge, InfoRow,
  LoadingSpinner, EmptyState,
  PageHeader, SearchBar,
} from "./assetsHelpers";

export default function AgentLogiciels() {
  const { t } = useTranslation();
  
  const [logiciels, setLogiciels] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await agentAPI.getMyLogiciels();
      setLogiciels(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = search
    ? logiciels.filter(l =>
        ["nom", "editeur", "version"].some(f =>
          l[f]?.toString().toLowerCase().includes(search.toLowerCase())
        )
      )
    : logiciels;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeader
          subtitle={t("pages.agentlogiciels.logiciels_qui_vous_sont_assignes")}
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
          <EmptyState icon={<MdStorage />} title={t("ui.empty.swAssigned")} subtitle={t("ui.messages.contactAdmin")} />
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "14px",
          }}>
            {filtered.map((log, i) => (
              <motion.div
                key={log.id}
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
                    background: "rgba(217,119,6,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <MdStorage style={{ fontSize: "24px", color: "#d97706" }} />
                  </div>
                  <StatusBadge status={log.status} />
                </div>

                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3c2e", marginBottom: "4px" }}>
                  {log.nom}
                </h3>
                <p style={{ fontSize: "12px", color: "#2d6a4f", marginBottom: "12px" }}>
                  {log.editeur} {log.version && `· v${log.version}`}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {log.nombreLicences && (
                    <InfoRow label={t("ui.labels.licenses")} value={log.nombreLicences} />
                  )}
                  {log.dateLicence && (
                    <InfoRow
                      label={t("ui.labels.expiresOn")}
                      value={new Date(log.dateLicence).toLocaleDateString("fr-FR")}
                      warning={new Date(log.dateLicence) < new Date()}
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