---
title: "Install Fission on Kubernetes"
linkTitle: Installation
weight: 4
description: >
  Install Fission with Helm, configure the CLI and verify your Kubernetes deployment with a test function.
---

For a first local deployment, use the [quickstart](/docs/getting-started/).
If you have a cluster, kubectl and Helm, [start the installation](#install-fission).

## Prerequisites

### Kubernetes Cluster

[Set up a cluster](https://kubernetes.io/docs/setup/) if you do not have one.

{{% notice info %}}
Fission {{< release-version >}} requires Kubernetes **1.32 or higher**.
The Helm chart enforces this through its `kubeVersion` constraint and the runtime `fission check` floor.
{{% /notice %}}

### Kubectl

[Install kubectl](https://kubernetes.io/docs/tasks/tools/#kubectl) and check that it can reach your cluster.

```console
kubectl version
```

### Helm

[Install Helm v3](https://helm.sh/docs/intro/install/) to use the Fission chart.
If you cannot use Helm, follow the [installation instructions without Helm](#without-helm).

## Install Fission

{{% notice warning %}}
Fission supports the `arm64` and `amd64` architectures only.
Support for `armv7` was removed in the 1.20.3 release.
{{% /notice %}}

### With Helm

{{% notice warning %}}
The `fission-core` chart was removed in the 1.15 release; use the `fission-all` chart instead.
See the [1.15 release notes]({{% ref "../releases/v1.15.0.md" %}}) for details, and the [Upgrade Guide]({{% ref "upgrade.md" %}}) if you are upgrading.
{{% /notice %}}

{{% notice info %}}
By default Fission serves functions in the `defaultNamespace` Helm chart value.
To serve more namespaces, the recommended approach since v1.27.0 is **tenant mode** — onboard each namespace at runtime with `fission tenant enable`, no control-plane restart.
See [Multi-namespace tenancy]({{% ref "../usage/multi-namespace-tenancy.md" %}}).
The older static approach — listing namespaces in the `additionalFissionNamespaces` chart value (introduced in the [1.18 release]({{% ref "../releases/v1.18.0.md" %}})) — still works and remains the default.
{{% /notice %}}

{{% notice warning %}}
The `builderNamespace` and `functionNamespace` parameters are deprecated and will be removed in a future Fission release.
{{% /notice %}}

{{% notice info %}}
`serviceType` and `routerServiceType` can be `NodePort` or `LoadBalancer` for external access to Fission in the steps below.
Use `ClusterIP` if you only need to reach Fission from within the cluster.

See [Customizing the Chart Before Installing](https://helm.sh/docs/intro/using_helm/#customizing-the-chart-before-installing).
To list all configurable options with detailed comments:

```shell
helm show values fission-charts/fission-all
```

See [Fission on ArtifactHub](https://artifacthub.io/packages/helm/fission-charts/fission-all) for the supported chart values.
{{% /notice %}}

{{< tabpane text=true >}}
{{% tab "GKE, AKS, EKS" %}}

If you cannot connect to your cluster, [check your kubeconfig](/docs/trouble-shooting/setup/kubernetes/#connecting-to-the-cluster-kubeconfig).

```sh
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
helm repo add fission-charts https://fission.github.io/fission-charts/
helm repo update
helm install --version {{% chart-version %}} --namespace $FISSION_NAMESPACE fission fission-charts/fission-all
```

{{% /tab %}}
{{% tab "Minikube, Docker Desktop, Kind" %}}

```sh
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
helm repo add fission-charts https://fission.github.io/fission-charts/
helm repo update
helm install --version {{% chart-version %}} --namespace $FISSION_NAMESPACE fission \
  --set serviceType=NodePort,routerServiceType=NodePort \
  fission-charts/fission-all
```

{{% /tab %}}
{{% tab "OpenShift without LoadBalancer" %}}

```sh
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
helm repo add fission-charts https://fission.github.io/fission-charts/
helm repo update
helm install --version {{% chart-version %}} --namespace $FISSION_NAMESPACE fission \
  --set serviceType=NodePort,routerServiceType=NodePort,logger.enableSecurityContext=true \
  fission-charts/fission-all
```

{{% /tab %}}
{{% tab "OpenShift" %}}

```sh
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
helm repo add fission-charts https://fission.github.io/fission-charts/
helm repo update
helm install --version {{% chart-version %}} --namespace $FISSION_NAMESPACE fission \
    --set logger.enableSecurityContext=true \
    fission-charts/fission-all
```

{{% /tab %}}
{{< /tabpane >}}


### Without helm

This method uses `kubectl apply` to install Fission.
You can edit the YAML file before applying it to your cluster.

{{% notice info %}}
`fission` is the recommended namespace for installing Fission.
To install into another namespace, use `helm`, or generate the YAML first with `helm template`.
{{% /notice %}}

Choose _one_ of the following commands to run:

{{< tabpane text=true >}}
{{% tab "Basic with LoadBalancer" %}}

```bash
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl config set-context --current --namespace=$FISSION_NAMESPACE
kubectl apply -f https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-all-{{% release-version %}}.yaml
kubectl config set-context --current --namespace=default #to change context to default namespace after installation
```

{{% /tab %}}
{{% tab "Minikube, Docker Desktop, Kind" %}}

```bash
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl config set-context --current --namespace=$FISSION_NAMESPACE
kubectl apply -f https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-all-{{% release-version %}}-minikube.yaml
kubectl config set-context --current --namespace=default #to change context to default namespace after installation
```

{{% /tab %}}
{{% tab "OpenShift" %}}

```bash
kubectl create -k "github.com/fission/fission/crds/v1?ref={{% release-version %}}"
export FISSION_NAMESPACE="fission"
kubectl create namespace $FISSION_NAMESPACE
kubectl config set-context --current --namespace=$FISSION_NAMESPACE
kubectl apply -f https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-all-{{% release-version %}}-openshift.yaml
kubectl config set-context --current --namespace=default #to change context to default namespace after installation
```

{{% /tab %}}
{{< /tabpane >}}

## Install Fission CLI

The Fission CLI operates Fission from the command line.
See the [Fission CLI reference]({{< ref "fission-cli" >}}) for more.

{{% notice info %}}
Pick the asset that matches your CPU architecture: use `arm64` on Apple Silicon Macs and ARM Linux, `amd64` on Intel/AMD.
{{% /notice %}}

{{< tabpane text=true >}}
{{% tab "macOS" %}}

```bash
# Apple Silicon (M1/M2/M3)
curl -Lo fission https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-{{% release-version %}}-darwin-arm64 \
    && chmod +x fission && sudo mv fission /usr/local/bin/

# Intel
curl -Lo fission https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-{{% release-version %}}-darwin-amd64 \
    && chmod +x fission && sudo mv fission /usr/local/bin/
```

{{% /tab %}}
{{% tab "Linux" %}}

```bash
# amd64
curl -Lo fission https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-{{% release-version %}}-linux-amd64 \
    && chmod +x fission && sudo mv fission /usr/local/bin/

# arm64
curl -Lo fission https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-{{% release-version %}}-linux-arm64 \
    && chmod +x fission && sudo mv fission /usr/local/bin/
```

{{% /tab %}}
{{% tab "NixOS" %}}

```sh
nix-env -iA nixos.fission
```

{{% /tab %}}
{{% tab "Windows" %}}
On Windows you can install the CLI with [Scoop](https://scoop.sh/):

```powershell
scoop install fission-cli
```

Alternatively, you can use the Linux binary on WSL, or download this windows executable: [fission.exe](https://github.com/fission/fission/releases/download/{{% release-version %}}/fission-{{% release-version %}}-windows-amd64.exe)
{{% /tab %}}
{{< /tabpane >}}


## Verify fission installation

These two commands confirm Fission is installed and its core components are healthy.

Run this command and verify the client and server versions match.

```shell
$ fission version
client:
  fission/core:
    BuildDate: "2024-09-02T09:32:57Z"
    GitCommit: cf55fbec
    Version: {{% release-version %}}
server:
  fission/core:
    BuildDate: "2024-09-02T09:32:57Z"
    GitCommit: cf55fbec
    Version: {{% release-version %}}

```

Run this command to check that Fission's core components are working properly.

```shell
$ fission check
fission-services
--------------------
√ executor is running fine
√ router is running fine
√ storagesvc is running fine
√ webhook is running fine

fission-version
--------------------
√ fission is up-to-date

```

{{% notice info %}}
If you enabled authentication while installing Fission, the commands above won't show a proper result until you generate an auth token.
See [How to generate auth token]({{% ref "authentication.md" %}}#generating-auth-token).
{{% /notice %}}

## Run an example

You're ready to use Fission.

{{% notice info %}}
It might take one or two minutes for Fission to start running. Check the status using `kubectl get pods -n fission`.
{{% /notice %}}

{{% notice info %}}
Ensure that functions are created within the specified namespaces: either the `defaultNamespace` or any listed in `additionalFissionNamespaces` from the Helm chart values.

To verify the namespaces the executor is monitoring, inspect the `FISSION_RESOURCE_NAMESPACES` environment variable using the following command:
`kubectl get deployment executor -n fission -o yaml | grep -A 2 FISSION`
{{% /notice %}}

{{% notice info %}}
You can pass `--namespace` or `-n` flag to `fission` CLI to specify the namespace for the function or environment.
{{% /notice %}}

{{< tabpane text=true >}}

{{% tab "Node.js function" %}}

```sh
# Add the stock NodeJS env to your Fission deployment
$ fission env create --name nodejs --image ghcr.io/fission/node-env

# A javascript function that prints "hello world"
$ curl -LO https://raw.githubusercontent.com/fission/examples/main/nodejs/hello.js

# Upload your function code to fission
$ fission function create --name hello-js --env nodejs --code hello.js

# Test your function.  This takes about 100msec the first time.
$ fission function test --name hello-js
Hello, world!
```

{{% /tab %}}
{{% tab "Python function" %}}

```sh
# Add the stock Python env to your Fission deployment
$ fission env create --name python --image ghcr.io/fission/python-env

# A Python function that prints "hello world"
$ curl -LO https://raw.githubusercontent.com/fission/examples/main/python/hello.py

# Upload your function code to fission
$ fission function create --name hello-py --env python --code hello.py

# Test your function.  This takes about 100msec the first time.
$ fission function test --name hello-py
Hello, world!
```

{{% /tab %}}
{{% tab "Go function" %}}

```sh
# Add the stock Go env to your Fission deployment
$ fission env create --name go --image ghcr.io/fission/go-env --builder ghcr.io/fission/go-builder

# A Go function that prints "hello world"
$ curl -LO https://raw.githubusercontent.com/fission/examples/main/go/hello-world/hello.go

# Upload your function code to fission
$ fission function create --name hello-go --env go --src hello.go --entrypoint Handler

# Wait for your source code to be built, package status should be succeeded. This may take a few minutes.
$ fission pkg list | grep hello-go
hello-go-8bb933b5-b12b-499b-a951-ee2245c8f1b5 succeeded    go     23 Nov 21 10:55 IST

# Test your function. This takes about 100msec the first time.
$ fission function test --name hello-go
Hello, world!
```

{{% /tab %}}
{{% tab "Java function" %}}

```sh
# Add the stock Java env to your Fission deployment
$ fission environment create --name java --image ghcr.io/fission/jvm-env --builder ghcr.io/fission/jvm-builder --keeparchive --version 3

# A Java function that prints "hello world"
$ mkdir -p src/main/java/io/fission/
$ curl -L https://raw.githubusercontent.com/fission/examples/main/java/hello-world/src/main/java/io/fission/HelloWorld.java \
  -o src/main/java/io/fission/HelloWorld.java
# pom.xml contains dependencies for the function.
$ curl -LO https://raw.githubusercontent.com/fission/environments/master/jvm/examples/java/pom.xml

# Upload your function code to fission via zip
$ zip java-src-pkg.zip -r src/ pom.xml
$ fission package create --name hello-pkg --env java --src java-src-pkg.zip
Package 'hello-pkg' created

# Wait for your source code to be built, package status should be succeeded. This may take a few minutes.
$ fission pkg list | grep hello-pkg
hello-pkg                                     succeeded    java   23 Nov 21 11:19 IST

# Test your function. This takes about 100msec the first time.
$ fission function create --name hello-java --env java --pkg hello-pkg --entrypoint io.fission.HelloWorld
$ fission function test --name hello-java
Hello World!
```

{{% /tab %}}
{{< /tabpane >}}

For more language tutorials, visit [Language]({{< ref "../usage/languages/" >}}).

## What's next?

If something went wrong, we'd love to help -- please [drop by the Fission slack](/slack) and ask for help.

Check out the [examples](https://github.com/fission/examples/tree/main) for some example functions.
