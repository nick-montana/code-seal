import { readFile } from 'node:fs/promises';
import path from 'node:path';

import type {
  ClusterListResponse,
  KubernetesNamespace,
  NamespaceListResponse,
  OpenShiftCluster,
  OpenShiftWorkload,
  WorkloadListResponse,
} from './types';

const NAMESPACES_RESPONSE_PATH = path.resolve(
  __dirname,
  '../../http/openshift_namespaces.json',
);

const CLUSTERS_RESPONSE_PATH = path.resolve(
  __dirname,
  '../../http/openshift_clusters.json',
);

const WORKLOADS_RESPONSE_PATH = path.resolve(
  __dirname,
  '../../http/openshift_workloads.json',
);

/**
 * Reads the mocked OpenShift namespace list response from disk.
 *
 * The response is a Kubernetes `NamespaceList` envelope; only the `items`
 * array is returned.
 *
 * @returns The namespaces from `src/http/openshift_namespaces.json`.
 *
 * @throws {Error} If the file cannot be read, is not valid JSON, or has no `items` array.
 */
export async function loadOpenShiftNamespaces(): Promise<KubernetesNamespace[]> {
  const raw = await readFile(NAMESPACES_RESPONSE_PATH, 'utf-8');
  const response: NamespaceListResponse = JSON.parse(raw);

  if (!Array.isArray(response.items)) {
    throw new Error(`Expected an "items" array in ${NAMESPACES_RESPONSE_PATH}`);
  }

  return response.items;
}

/**
 * Reads the mocked OpenShift Cluster Manager cluster list response from disk.
 *
 * The response is an OCM `ClusterList` envelope; only the `items` array is
 * returned.
 *
 * @returns The clusters from `src/http/openshift_clusters.json`.
 *
 * @throws {Error} If the file cannot be read, is not valid JSON, or has no `items` array.
 */
export async function loadOpenShiftClusters(): Promise<OpenShiftCluster[]> {
  const raw = await readFile(CLUSTERS_RESPONSE_PATH, 'utf-8');
  const response: ClusterListResponse = JSON.parse(raw);

  if (!Array.isArray(response.items)) {
    throw new Error(`Expected an "items" array in ${CLUSTERS_RESPONSE_PATH}`);
  }

  return response.items;
}

/**
 * Reads the mocked OpenShift workload list response from disk.
 *
 * The response is a Kubernetes `List` of Deployments, StatefulSets and
 * DaemonSets from every cluster; only the `items` array is returned.
 *
 * @returns The workloads from `src/http/openshift_workloads.json`.
 *
 * @throws {Error} If the file cannot be read, is not valid JSON, or has no `items` array.
 */
export async function loadOpenShiftWorkloads(): Promise<OpenShiftWorkload[]> {
  const raw = await readFile(WORKLOADS_RESPONSE_PATH, 'utf-8');
  const response: WorkloadListResponse = JSON.parse(raw);

  if (!Array.isArray(response.items)) {
    throw new Error(`Expected an "items" array in ${WORKLOADS_RESPONSE_PATH}`);
  }

  return response.items;
}
