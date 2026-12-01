import type { KubernetesNamespace, OpenShiftCluster, OpenShiftWorkload } from './types';
import { loadOpenShiftClusters, loadOpenShiftNamespaces, loadOpenShiftWorkloads } from './utils';

/**
 * Returns the OpenShift namespaces read from the mocked namespace list response.
 *
 * @returns The namespaces from `src/http/openshift_namespaces.json`.
 *
 * @throws {Error} If the response file cannot be read or parsed.
 */
export async function getOpenShiftNamespaces(): Promise<KubernetesNamespace[]> {
  return loadOpenShiftNamespaces();
}

/**
 * Returns the OpenShift clusters read from the mocked cluster list response.
 *
 * @returns The clusters from `src/http/openshift_clusters.json`.
 *
 * @throws {Error} If the response file cannot be read or parsed.
 */
export async function getOpenShiftClusters(): Promise<OpenShiftCluster[]> {
  return loadOpenShiftClusters();
}

/**
 * Returns the OpenShift workloads read from the mocked workload list response.
 *
 * @returns The workloads from `src/http/openshift_workloads.json`.
 *
 * @throws {Error} If the response file cannot be read or parsed.
 */
export async function getOpenShiftWorkloads(): Promise<OpenShiftWorkload[]> {
  return loadOpenShiftWorkloads();
}
