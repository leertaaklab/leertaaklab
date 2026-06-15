function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

export function maakDoelclusters(geselecteerdeDoelen = []) {
  return safeArray(geselecteerdeDoelen).reduce((clusters, doel) => {
    const clusterNamen = safeArray(doel.doelClusters);

    const namen =
      clusterNamen.length > 0
        ? clusterNamen
        : [doel.cluster || "Nog niet geclusterd"];

    namen.forEach((clusterNaam) => {
      if (!clusters[clusterNaam]) {
        clusters[clusterNaam] = [];
      }

      clusters[clusterNaam].push(doel);
    });

    return clusters;
  }, {});
}