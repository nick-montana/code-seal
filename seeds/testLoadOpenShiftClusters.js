/**
 * Seed: openshift_clusters
 * Loads the sample OpenShift clusters for local/testing use, read straight
 * from the mocked GET /api/clusters_mgmt/v1/clusters response so the seed and
 * the load job always use the same data.
 */

const { items: clusters } = require('../src/http/openshift_clusters.json');

exports.seed = async function (knex) {
  // Clear existing rows before reseeding
  await knex('openshift_clusters').del();

  await knex('openshift_clusters').insert(
    clusters.map((cluster) => ({
      id: cluster.id,
      name: cluster.name,
      display_name: cluster.display_name,
      external_id: cluster.external_id,
      state: cluster.state,
      openshift_version: cluster.openshift_version,
      product: cluster.product?.id ?? null,
      cloud_provider: cluster.cloud_provider?.id ?? null,
      region: cluster.region?.id ?? null,
      multi_az: cluster.multi_az,
      managed: cluster.managed,
      api_url: cluster.api?.url ?? null,
      console_url: cluster.console?.url ?? null,
      master_nodes: cluster.nodes?.master ?? null,
      infra_nodes: cluster.nodes?.infra ?? null,
      compute_nodes: cluster.nodes?.compute ?? null,
      creation_timestamp: cluster.creation_timestamp,
    })),
  );
};
