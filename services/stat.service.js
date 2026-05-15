import prisma from "../lib/prisma.js";

export const getDashboardStatsData = async () => {
  const now = new Date();
  
  // 1. Génération des dates pour les 7 derniers jours (Graphique Sessions)
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(now.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  // 2. Génération des dates pour les 12 derniers mois (Graphique Revenus)
  const last12Months = [...Array(12)].map((_, i) => {
    return new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
  });

  // Exécution parallèle pour une performance maximale
  const [
    candidateCount,
    instructorCount,
    sessionsToday,
    totalRevenueStats,
    examStats,
    rawSessions,
    rawPayments
  ] = await Promise.all([
    prisma.candidate.count(),
    prisma.instructor.count(),
    
    // Sessions d'aujourd'hui uniquement (pour la carte de stats)[cite: 3, 5]
    prisma.session.count({
      where: {
        startTime: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    }),

    // Revenus totaux
    prisma.payment.aggregate({ _sum: { amount: true } }),

    // Examens pour le taux de réussite[cite: 3]
    prisma.exam.findMany({ select: { status: true } }),

    // Récupération brute des sessions pour le graphique
    prisma.session.findMany({
      where: { startTime: { gte: last7Days[0] } },
      select: { startTime: true }
    }),

    // Récupération brute des paiements pour le graphique
    prisma.payment.findMany({
      where: { createdAt: { gte: last12Months[0] } },
      select: { amount: true, createdAt: true }
    })
  ]);

  // --- TRAITEMENT DES DONNÉES POUR LES GRAPHIQUES ---

  // Remplissage du tableau des 7 derniers jours[cite: 4]
  const weeklySessions = last7Days.map(date => {
    const dateStr = date.toDateString();
    return rawSessions.filter(s => new Date(s.startTime).toDateString() === dateStr).length;
  });

  // Remplissage du tableau des 12 derniers mois[cite: 4]
  const monthlyRevenueData = last12Months.map(date => {
    const month = date.getMonth();
    const year = date.getFullYear();
    return rawPayments
      .filter(p => {
        const pDate = new Date(p.createdAt);
        return pDate.getMonth() === month && pDate.getFullYear() === year;
      })
      .reduce((sum, p) => sum + (p.amount || 0), 0);
  });

  // Calcul du taux de réussite[cite: 3]
  const passed = examStats.filter(e => 
    ['réussi', 'reussi'].includes(e.status?.toLowerCase())
  ).length;
  const totalFinished = examStats.filter(e => 
    e.status?.toLowerCase() !== 'en attente'
  ).length;

  return {
    candidates: candidateCount,
    instructors: instructorCount,
    sessionsToday: sessionsToday,
    totalRevenue: totalRevenueStats._sum.amount || 0,
    successRate: totalFinished > 0 ? Math.round((passed / totalFinished) * 100) : 0,
    // Données envoyées pour Chart.js[cite: 4]
    weeklySessions, 
    monthlyRevenueData,
    weeklyLabels: last7Days.map(d => d.toLocaleDateString('fr-FR', { weekday: 'short' })),
    monthlyLabels: last12Months.map(d => d.toLocaleDateString('fr-FR', { month: 'short' }))
  };
};