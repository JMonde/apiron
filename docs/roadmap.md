# APIronAI Roadmap

## Phase 1: Core Infrastructure (Weeks 1-4)

### Week 1-2: Project Setup
- [x] Project structure scaffolding
- [x] Docker Compose configuration
- [x] Basic CI/CD pipeline
- [ ] Rust service skeletons
- [ ] Python service skeletons
- [ ] Next.js frontend setup

### Week 3-4: Mock Implementation
- [x] Mock database layer
- [x] Mock authentication
- [x] Seed data scripts
- [ ] Complete mock API endpoints
- [ ] Frontend integration with mocks

## Phase 2: Ingestion Pipeline (Weeks 5-6)

### Week 5: OpenTelemetry Integration
- [ ] OTLP protocol implementation
- [ ] Trace ingestion endpoint
- [ ] Log ingestion endpoint
- [ ] Metrics ingestion endpoint

### Week 6: Kafka Integration
- [ ] Kafka topic setup
- [ ] Producer implementation
- [ ] Consumer groups
- [ ] Batch processing

## Phase 3: Query Service (Week 7)

### Week 7: ClickHouse Integration
- [ ] ClickHouse schema setup
- [ ] Query optimization
- [ ] Aggregation queries
- [ ] Time-range queries

## Phase 4: Frontend Core (Weeks 8-9)

### Week 8: Dashboard
- [x] Basic dashboard layout
- [ ] Real-time metrics
- [ ] Service health cards
- [ ] Traffic charts

### Week 9: Navigation & Layout
- [x] Sidebar navigation
- [x] Header component
- [x] Responsive design
- [ ] Theme switching

## Phase 5: Graph Visualization (Weeks 10-11)

### Week 10: Three.js Integration
- [x] Basic 3D scene setup
- [x] Node rendering
- [x] Edge rendering
- [ ] Force-directed layout

### Week 11: Graph Interactions
- [x] Node selection
- [x] Detail panel
- [ ] Zoom/pan controls
- [ ] Node search

## Phase 6: Schema Intelligence (Weeks 12-13)

### Week 12: Schema Detection
- [x] Schema inference algorithm
- [x] Field type detection
- [ ] Schema versioning
- [ ] Schema drift detection

### Week 13: Schema Validation
- [x] Payload validation
- [ ] Schema comparison
- [ ] Schema diff visualization
- [ ] Schema registry

## Phase 7: Mapping Engine (Weeks 14-15)

### Week 14: Mapping Suggestions
- [x] Field matching heuristics
- [ ] Confidence scoring
- [ ] Mapping preview
- [ ] Manual mapping editor

### Week 15: Transformations
- [x] Direct mapping
- [ ] String transformations
- [ ] Type conversions
- [ ] Custom transformations

## Phase 8: AI Services (Weeks 16-17)

### Week 16: Adapter Generation
- [x] Code generation templates
- [ ] Multi-language support
- [ ] Test generation
- [ ] Code review

### Week 17: AI Insights
- [ ] Anomaly explanation
- [ ] Root cause analysis
- [ ] Optimization recommendations
- [ ] Natural language queries

## Phase 9: Anomaly Detection (Weeks 18-19)

### Week 18: Streaming Detection
- [ ] Statistical anomaly detection
- [ ] Threshold-based alerts
- [ ] Pattern matching
- [ ] Multi-metric correlation

### Week 19: Alerting
- [x] Anomaly storage
- [ ] Alert routing
- [ ] Notification channels
- [ ] Alert suppression

## Phase 10: Testing & Polish (Weeks 20-21)

### Week 20: Testing
- [ ] Unit tests (>80% coverage)
- [ ] Integration tests
- [ ] Load testing
- [ ] Chaos engineering tests

### Week 21: Documentation & Demo
- [x] API documentation
- [x] Architecture documentation
- [x] Demo scenarios
- [ ] User guide
- [ ] Deployment guide

---

## Future Enhancements (Post-MVP)

### CLI Tool
- [ ] `apiron-cli` with kubectl-style commands
- [ ] Interactive queries
- [ ] Service inspection
- [ ] Trace visualization in terminal

### VSCode Extension
- [ ] Inline trace visualization
- [ ] Schema validation
- [ ] Quick adapter generation
- [ ] Error highlighting

### Integrations
- [ ] Grafana plugin
- [ ] Slack/Discord bot
- [ ] Postman integration
- [ ] GitHub Actions

### Advanced Features
- [ ] Machine learning models for anomaly detection
- [ ] Predictive scaling recommendations
- [ ] Automated remediation
- [ ] Multi-cluster support

### Enterprise Features
- [ ] SSO integration (SAML, OIDC)
- [ ] Audit logging
- [ ] RBAC with fine-grained permissions
- [ ] Multi-tenancy support

---

## Success Metrics

### Technical Metrics
- Ingestion throughput: >1M events/sec
- Query latency: <100ms p99
- Mapping accuracy: >90%
- Anomaly detection: <1s latency
- Test coverage: >80%

### User Metrics
- Time to detect issues: <1 minute
- Time to resolve issues: <10 minutes
- User satisfaction: >4.5/5
- Demo completion rate: >90%

### Business Metrics
- GitHub stars: >1000 in first month
- Active users: >100 weekly
- Community contributions: >10 PRs
- Production deployments: >10

---

*Last Updated: 2026-03-19*
*Version: 1.0*
