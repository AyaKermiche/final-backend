import { getDashboardStatsData } from "../services/stat.service.js";

export const getDashboardStatsController = async (req, res) => {
  try {
    // Récupérer les paramètres de requête
    const { period = 'today', revenuePeriod = 'total' } = req.query;

    const stats = await getDashboardStatsData({ period, revenuePeriod });
    return res.status(200).json(stats);
  } catch (error) {
    console.error("Erreur Statistiques Controller:", error);
    return res.status(500).json({ 
      message: "Erreur lors de la récupération des statistiques", 
      error: error.message 
    });
  }
};