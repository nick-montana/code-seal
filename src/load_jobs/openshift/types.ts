interface NamespaceMetadata {
    name: string;
    uid: string;
    resourceVersion: string;
    creationTimestamp: string;
    labels?: Record<string, string>;
    annotations?: Record<string, string>;
}

interface NamespaceSpec {
    finalizers: string[];
}

type NamespacePhase = "Active" | "Terminating";

interface NamespaceStatus {
    phase: NamespacePhase;
}

export interface KubernetesNamespace {
    metadata: NamespaceMetadata;
    spec: NamespaceSpec;
    status: NamespaceStatus;
}

interface NamespaceListMetadata {
    resourceVersion: string;
    continue?: string;
}

export interface NamespaceListResponse {
    kind: "NamespaceList";
    apiVersion: string;
    metadata: NamespaceListMetadata;
    items: KubernetesNamespace[];
}

// ---------------------------------------------------------------------------
// Clusters: OpenShift Cluster Manager (OCM) GET /api/clusters_mgmt/v1/clusters
// ---------------------------------------------------------------------------

export type ClusterState =
  | 'error'
  | 'hibernating'
  | 'installing'
  | 'pending'
  | 'powering_down'
  | 'ready'
  | 'resuming'
  | 'uninstalling'
  | 'unknown'
  | 'validating'
  | 'waiting';

interface OcmLink<TKind extends string> {
  kind: TKind;
  id: string;
}

interface ClusterNodes {
  master: number;
  infra: number;
  compute: number;
}

export interface OpenShiftCluster {
  kind: 'Cluster';
  id: string;
  href: string;
  name: string;
  display_name: string;
  external_id: string;
  state: ClusterState;
  openshift_version: string;
  product: OcmLink<'ProductLink'>;
  cloud_provider: OcmLink<'CloudProviderLink'>;
  region: OcmLink<'CloudRegionLink'>;
  multi_az: boolean;
  managed: boolean;
  api: { url: string; listening: 'external' | 'internal' };
  console: { url: string };
  nodes: ClusterNodes;
  creation_timestamp: string;
}

export interface ClusterListResponse {
  kind: 'ClusterList';
  page: number;
  size: number;
  total: number;
  items: OpenShiftCluster[];
}

// ---------------------------------------------------------------------------
// Workloads: Deployments, StatefulSets and DaemonSets across all clusters
// (`kubectl get deployments,statefulsets,daemonsets -A -o json`, one response
// per cluster, merged by the collector).
// ---------------------------------------------------------------------------

/** Annotation the collector adds to each workload to record its source cluster. */
export const CLUSTER_NAME_ANNOTATION = 'harmonyze.io/cluster-name';

export type WorkloadKind = 'Deployment' | 'StatefulSet' | 'DaemonSet';

interface WorkloadMetadata {
  name: string;
  namespace: string;
  uid: string;
  resourceVersion: string;
  generation: number;
  creationTimestamp: string;
  labels?: Record<string, string>;
  annotations?: Record<string, string>;
}

export interface WorkloadContainer {
  name: string;
  image: string;
}

interface PodTemplate {
  metadata: { labels: Record<string, string> };
  spec: { containers: WorkloadContainer[] };
}

interface LabelSelector {
  matchLabels: Record<string, string>;
}

interface ReplicatedWorkloadStatus {
  observedGeneration: number;
  replicas: number;
  readyReplicas?: number;
  availableReplicas?: number;
  updatedReplicas?: number;
}

export interface DeploymentWorkload {
  apiVersion: 'apps/v1';
  kind: 'Deployment';
  metadata: WorkloadMetadata;
  spec: { replicas: number; selector: LabelSelector; template: PodTemplate };
  status: ReplicatedWorkloadStatus;
}

export interface StatefulSetWorkload {
  apiVersion: 'apps/v1';
  kind: 'StatefulSet';
  metadata: WorkloadMetadata;
  spec: { replicas: number; serviceName: string; selector: LabelSelector; template: PodTemplate };
  status: ReplicatedWorkloadStatus;
}

export interface DaemonSetWorkload {
  apiVersion: 'apps/v1';
  kind: 'DaemonSet';
  metadata: WorkloadMetadata;
  spec: { selector: LabelSelector; template: PodTemplate };
  status: {
    observedGeneration: number;
    desiredNumberScheduled: number;
    currentNumberScheduled: number;
    numberReady: number;
    numberAvailable?: number;
    updatedNumberScheduled?: number;
  };
}

export type OpenShiftWorkload = DeploymentWorkload | StatefulSetWorkload | DaemonSetWorkload;

export interface WorkloadListResponse {
  apiVersion: 'v1';
  kind: 'List';
  metadata: { resourceVersion: string };
  items: OpenShiftWorkload[];
}
