/**
 * Seed: openshift_workloads
 * Loads the sample OpenShift workloads (Deployments, StatefulSets and
 * DaemonSets) for local/testing use, read straight from the mocked workload
 * list response so the seed and the load job always use the same data.
 */

const { items: workloads } = require('../src/http/openshift_workloads.json');

const CLUSTER_NAME_ANNOTATION = 'harmonyze.io/cluster-name';

/**
 * Normalizes replica counts across workload kinds. DaemonSets report
 * scheduled/ready node counts instead of replicas.
 */
function replicaCounts(workload) {
  const status = workload.status ?? {};

  if (workload.kind === 'DaemonSet') {
    return {
      desired_replicas: status.desiredNumberScheduled ?? 0,
      ready_replicas: status.numberReady ?? 0,
      available_replicas: status.numberAvailable ?? 0,
    };
  }

  return {
    desired_replicas: workload.spec?.replicas ?? 0,
    ready_replicas: status.readyReplicas ?? 0,
    available_replicas: status.availableReplicas ?? 0,
  };
}

exports.seed = async function (knex) {
  // Clear existing rows before reseeding
  await knex('openshift_workloads').del();

  await knex('openshift_workloads').insert(
    workloads.map((workload) => {
      const { metadata } = workload;

      return {
        uid: metadata.uid,
        cluster_name: metadata.annotations?.[CLUSTER_NAME_ANNOTATION],
        namespace: metadata.namespace,
        kind: workload.kind,
        name: metadata.name,
        resource_version: metadata.resourceVersion,
        generation: metadata.generation ?? null,
        creation_timestamp: metadata.creationTimestamp,
        ...replicaCounts(workload),
        containers: JSON.stringify(workload.spec?.template?.spec?.containers ?? []),
        labels: metadata.labels ? JSON.stringify(metadata.labels) : null,
        annotations: metadata.annotations ? JSON.stringify(metadata.annotations) : null,
      };
    }),
  );
};
