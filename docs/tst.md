# Maintenance: HA Checklist & Operations

:::note
**Mục tiêu:** Đảm bảo hệ thống đạt 99.9% uptime với checklist vận hành toàn diện. Thiết lập routine maintenance, alerting, và incident response.
**Kết quả mong đợi:** Có checklist vận hành hoàn chỉnh, dashboard monitoring hoạt động, runbook cho các sự cố, và lịch maintenance định kỳ.
:::

## 1. Overview bài thực hành này

### Làm những gì?

```mermaid
flowchart TD
    subgraph phase5["Phase 5 — Thực hành"]
        direction TB
        A["✅ HA Checklist Review"] --> B["✅ Alerting Setup"]
        B --> C["✅ Runbook Documentation"]
        C --> D["✅ Chaos Testing"]
        D --> E["✅ Maintenance Calendar"]
        E --> F["✅ Incident Response Drill"]
    end
```

### Kết quả mong đợi

```bash
# Alerting hoạt động
kubectl get prometheusrules -n monitoring
# → Rules cho error rate, latency, CPU, disk, etc.

# Runbook có sẵn
ls docs/runbooks/
# → high-error-rate.md, db-failover.md, pod-crash.md

# Chaos test chạy định kỳ
kubectl get cronjobs -n render
# → chaos-kill-pod, db-failover-test

# Maintenance calendar
cat docs/maintenance-calendar.md
# → Daily/Weekly/Monthly/Quarterly tasks
```

### Verify nodes

```bash
kubectl get nodes
# NAME           STATUS   ROLES           AGE   VERSION
# minikube       Ready    control-plane   1m    v1.28.x
# minikube-m02   Ready    <none>          1m    v1.28.x
# minikube-m03   Ready    <none>          1m    v1.28.x
```
