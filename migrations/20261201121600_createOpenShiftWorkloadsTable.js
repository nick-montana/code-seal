/**
 * Migration: create the openshift_workloads table
 * Matches the OpenShiftWorkload union (Deployment | StatefulSet | DaemonSet).
 *
 * Replica counts are normalized across kinds: for DaemonSets, the desired /
 * ready / available counts come from desiredNumberScheduled / numberReady /
 * numberAvailable. cluster_name joins to openshift_clusters.name and
 * namespace joins to namespace_metadata.name.
 *
 * containers, labels and annotations are open-ended, so they're stored as
 * jsonb rather than flattened into columns.
 */

exports.up = function (knex) {
  return knex.schema.createTable('openshift_workloads', (table) => {
    table.string('uid').primary();
    table.string('cluster_name').notNullable();
    table.string('namespace').notNullable();
    table.string('kind').notNullable();
    table.string('name').notNullable();
    table.string('resource_version').notNullable();
    table.integer('generation').nullable();
    table.timestamp('creation_timestamp').notNullable();

    table.integer('desired_replicas').notNullable().defaultTo(0);
    table.integer('ready_replicas').notNullable().defaultTo(0);
    table.integer('available_replicas').notNullable().defaultTo(0);

    // spec.template.spec.containers: { name, image }[]
    table.jsonb('containers').nullable();
    // labels?: Record<string, string>
    table.jsonb('labels').nullable();
    // annotations?: Record<string, string>
    table.jsonb('annotations').nullable();

    // The same workload name can run in several clusters and namespaces
    table.unique(['cluster_name', 'namespace', 'kind', 'name']);
    table.index('cluster_name');
    table.index('name');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable('openshift_workloads');
};
