/**
 * Interactive DevOps Terminal Simulation for Akash Bora Portfolio
 * Specializing in AWS Cloud, Kubernetes (EKS/GKE), Terraform, CI/CD & Linux Systems
 */

document.addEventListener('DOMContentLoaded', () => {
  const terminalBody = document.getElementById('terminal-body');
  const terminalInput = document.getElementById('terminal-input');
  
  if (!terminalBody || !terminalInput) return;

  const commandHistory = [];
  let historyIndex = -1;

  const terminalCommands = {
    help: () => `
<span class="terminal-highlight">Available Cloud &amp; Systems Commands:</span>
  <span class="terminal-success">about</span>            - View Akash's professional summary
  <span class="terminal-success">skills</span>           - View core technical stack &amp; tools
  <span class="terminal-success">experience</span>       - View work history (Groots, Hisan Labs, Tradetron)
  <span class="terminal-success">kubectl get nodes</span> - Inspect live Kubernetes cluster nodes
  <span class="terminal-success">kubectl get pods</span>  - View microservices running on EKS
  <span class="terminal-success">terraform apply</span>   - Provision AWS Cloud Infrastructure
  <span class="terminal-success">gitops sync</span>       - Trigger Argo CD declarative deployment
  <span class="terminal-success">linux diag</span>        - Run Linux production server health check
  <span class="terminal-success">contact</span>           - Get direct phone, email &amp; LinkedIn
  <span class="terminal-success">clear</span>             - Clear terminal screen
`,
    about: () => `
<span class="terminal-highlight">Akash Bora</span> - <span class="terminal-success">Cloud &amp; DevOps Engineer | AWS, Kubernetes, Terraform &amp; Linux</span>
Location: Pune, Maharashtra | Current: Cloud Engineer @ Groots Software Technologies
Summary: Results-driven Cloud &amp; DevOps Engineer with 2+ years of experience across AWS cloud operations, Linux systems, CI/CD pipelines, Kubernetes workloads, and Terraform Infrastructure as Code.
`,
    skills: () => `
<span class="terminal-highlight">Cloud Platforms:</span> AWS (EC2, EKS, ECS Fargate, RDS, VPC, ALB, Lambda, S3, ECR, CloudFormation, IAM), GCP (Exposure)
<span class="terminal-highlight">Containers &amp; GitOps:</span> Docker, Kubernetes (EKS, GKE), Helm, HPA, ECR, Argo CD, Istio Mesh, NGINX Ingress
<span class="terminal-highlight">CI/CD &amp; DevSecOps:</span> Jenkins, GitHub Actions, GitLab CI/CD, SonarQube (SAST), Trivy, AWS IAM, K8s RBAC
<span class="terminal-highlight">IaC &amp; Scripting:</span> Terraform, AWS CloudFormation, Ansible, Bash, Python
<span class="terminal-highlight">Linux &amp; Databases:</span> RHEL, Ubuntu, CentOS, Debian | MySQL, PostgreSQL, MongoDB
<span class="terminal-highlight">Observability:</span> Prometheus, Grafana, AWS CloudWatch
`,
    experience: () => `
<span class="terminal-highlight">1. Groots Software Technologies</span> | Cloud Engineer (Jun 2026 – Present, Pune)
   • Multi-account AWS governance (CloudFormation, IAM), FinOps ingestion (AWS CUR 2.0 / FOCUS 1.2), Amazon EKS &amp; PostgreSQL/TimescaleDB
<span class="terminal-highlight">2. Hisan Labs Pvt. Ltd.</span> | DevOps Engineer (May 2025 – May 2026 · 1 yr, Pune)
   • AWS/GKE Kubernetes (EKS + HPA + Istio + NGINX), Terraform IaC, Jenkins/GitLab/GitHub Actions, Argo CD GitOps, Prometheus &amp; Grafana
<span class="terminal-highlight">3. Tradetron</span> | Linux Engineer (Jan 2023 – Dec 2023 · 1 yr, Mumbai)
   • Production Linux administration (RHEL, Ubuntu, CentOS), Bash automation scripts, system/network diagnostics &amp; incident runbooks
`,
    cert: () => `
<span class="terminal-warning">AWS Certified Solutions Architect – Professional (SAP)</span>
Validation: Complex multi-tier cloud architectures, security, and high availability.
Education: M.Sc. Computer Science (2022) &amp; B.Sc. Computer Science (2020).
`,
    certifications: () => terminalCommands.cert(),
    'linux diag': () => `
<span class="terminal-highlight">[root@prod-rhel-node ~]# ./linux_system_audit.sh</span>
[00:01] Checking kernel parameters &amp; file descriptors: <span class="terminal-success">sysctl fs.file-max = 2097152 (OPTIMAL)</span>
[00:02] Memory &amp; Swap diagnostics: <span class="terminal-success">MemAvailable: 78.4% | SwapUsed: 0% (HEALTHY)</span>
[00:03] Disk I/O &amp; Inode consumption: <span class="terminal-success">/dev/nvme0n1p1: 42% used, Inodes: 18% used (CLEAN)</span>
[00:04] Systemd active units: <span class="terminal-success">142 loaded, 0 failed, 0 degraded</span>
<span class="terminal-success">✓ Linux Production Environment verified: 100% operational.</span>
`,
    'kubectl get nodes': () => `
<span class="terminal-highlight">NAME                          STATUS   ROLES    AGE   VERSION</span>
ip-10-0-1-12.ec2.internal     <span class="terminal-success">Ready</span>    node     42d   v1.28.3-eks
ip-10-0-2-45.ec2.internal     <span class="terminal-success">Ready</span>    node     42d   v1.28.3-eks
ip-10-0-3-88.ec2.internal     <span class="terminal-success">Ready</span>    node     18d   v1.28.3-eks
<span class="terminal-success">Cluster Health: 100% OK (HPA Dynamic Scaling Active: 2-4 nodes)</span>
`,
    'kubectl get pods': () => `
<span class="terminal-highlight">NAMESPACE     NAME                           READY   STATUS    RESTARTS   AGE</span>
production    auth-service-789bfb569-8j2k1   1/1     <span class="terminal-success">Running</span>   0          5d
production    api-gateway-55694ccb4-9lp02    1/1     <span class="terminal-success">Running</span>   0          12d
production    payment-worker-6789f89a-w4r9q  1/1     <span class="terminal-success">Running</span>   0          3d
argocd        argocd-server-5d6489bc6-q12z7  1/1     <span class="terminal-success">Running</span>   0          42d
monitoring    prometheus-server-0            2/2     <span class="terminal-success">Running</span>   0          42d
istio-system  istiod-6d7b9c8d5-x9k2m         1/1     <span class="terminal-success">Running</span>   0          42d
`,
    'terraform apply': () => `
<span class="terminal-highlight">Terraform v1.7.0</span>
Initializing provider plugins...
aws_vpc.prod_vpc: Refreshing state... [id=vpc-089b2c]
aws_eks_cluster.prod_eks: Refreshing state... [id=eks-prod-cluster]
<span class="terminal-success">Apply complete! Resources: 0 added, 0 changed, 0 destroyed.</span>
<span class="terminal-highlight">Outputs:</span>
eks_cluster_endpoint = "https://72E5D0.gr7.us-east-1.eks.amazonaws.com"
alb_dns_name = "k8s-prod-ingress-alb.amazonaws.com"
`,
    'gitops sync': () => `
<span class="terminal-highlight">Argo CD GitOps Sync Engine</span>
Fetching target revision 'HEAD' from repository...
Comparing target state to live cluster state...
Syncing app: <span class="terminal-success">microservices-prod</span> (Revision: 8f3c4e2)
✓ Pod/auth-service updated (Zero-downtime rolling update)
✓ Service/auth-service configured
<span class="terminal-success">✓ Health Status: Healthy | Sync Status: Synced</span>
`,
    contact: () => `
<span class="terminal-highlight">Get in Touch with Akash Bora:</span>
• Email:    <a href="mailto:akashbora0082@gmail.com" class="terminal-highlight">akashbora0082@gmail.com</a>
• Phone:    <a href="tel:+917057100082" class="terminal-highlight">+91-7057100082</a>
• LinkedIn: <a href="https://www.linkedin.com/in/akash-bora/" target="_blank" class="terminal-highlight">linkedin.com/in/akash-bora</a>
• GitHub:   <a href="https://github.com/Akashbora02" target="_blank" class="terminal-highlight">github.com/Akashbora02</a>
• Location: Pune, Maharashtra
`,
    clear: () => {
      terminalBody.innerHTML = '';
      return '';
    }
  };

  function appendTerminalLine(content) {
    const div = document.createElement('div');
    div.className = 'terminal-output';
    div.innerHTML = content;
    terminalBody.appendChild(div);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function handleCommand(cmdText) {
    const raw = cmdText.trim();
    if (!raw) return;

    commandHistory.push(raw);
    historyIndex = commandHistory.length;

    // Echo input
    appendTerminalLine(`<span class="terminal-prompt">akash@cloud-shell</span>:<span class="terminal-path">~/infra</span>$ <span class="terminal-cmd">${escapeHtml(raw)}</span>`);

    const lower = raw.toLowerCase();

    // Check direct commands
    if (terminalCommands[lower]) {
      const res = terminalCommands[lower]();
      if (res) appendTerminalLine(res);
      return;
    }

    if (lower === 'cls') {
      terminalCommands.clear();
      return;
    }

    appendTerminalLine(`<span class="terminal-warning">command not found: "${escapeHtml(raw)}". Type <span class="terminal-highlight">'help'</span> for available commands.</span>`);
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Keyboard navigation & Enter
  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = terminalInput.value;
      terminalInput.value = '';
      handleCommand(val);
    } else if (e.key === 'ArrowUp') {
      if (commandHistory.length > 0 && historyIndex > 0) {
        historyIndex--;
        terminalInput.value = commandHistory[historyIndex];
      }
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      if (historyIndex < commandHistory.length - 1) {
        historyIndex++;
        terminalInput.value = commandHistory[historyIndex];
      } else {
        historyIndex = commandHistory.length;
        terminalInput.value = '';
      }
      e.preventDefault();
    }
  });

  // Keep terminal focused when clicking inside terminal box
  const terminalWindow = document.querySelector('.terminal-window');
  if (terminalWindow) {
    terminalWindow.addEventListener('click', () => {
      terminalInput.focus();
    });
  }

  // Initial welcome sequence
  appendTerminalLine(`
<span class="terminal-success">✓ Connected to Akash Bora DevOps Control Shell (AWS, K8s &amp; Linux)</span>
Type <span class="terminal-highlight">'help'</span>, <span class="terminal-highlight">'skills'</span>, <span class="terminal-highlight">'experience'</span>, or <span class="terminal-highlight">'linux diag'</span>.
`);
  appendTerminalLine(`<span class="terminal-prompt">akash@cloud-shell</span>:<span class="terminal-path">~/infra</span>$ <span class="terminal-cmd">linux diag</span>`);
  appendTerminalLine(terminalCommands['linux diag']());
});
