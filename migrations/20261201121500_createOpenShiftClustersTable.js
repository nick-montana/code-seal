/**
 * Migration: create the openshift_clusters table
 * Matches the OpenShiftCluster interface (OpenShift Cluster Manager API).
 *
 * The nested OCM link objects (product, cloud_provider, region) and the node
 * counts are flattened into columns because they have a fixed shape.
 */

exports.up = function (knex) {
  return knex.schema.createTable('openshift_clusters', (table) => {
    table.string('id').primary();
    table.string('name').notNullable().unique();
    table.string('display_name').nullable();
    table.string('external_id').nullable();
    table.string('state').notNullable();
    table.string('openshift_version').notNullable();

    // product.id / cloud_provider.id / region.id
    table.string('product').nullable();
    table.string('cloud_provider').nullable();
    table.string('region').nullable();

    table.boolean('multi_az').notNullable().defaultTo(false);
    table.boolean('managed').notNullable().defaultTo(false);

    // api.url / console.url
    table.string('api_url', 512).nullable();
    table.string('console_url', 512).nullable();

    // nodes.master / nodes.infra / nodes.compute
    table.integer('master_nodes').nullable();
    table.integer('infra_nodes').nullable();
    table.integer('compute_nodes').nullable();

    table.timestamp('creation_timestamp').notNullable();
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('openshift_clusters');
};
