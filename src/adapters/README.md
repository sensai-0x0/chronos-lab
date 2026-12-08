# Adapters

Transport and data-source adapters (e.g. WebSocket/REST clients for `services/chronos-intelligence`, external event streams, or dataset loaders).
Keep adapters decoupled from `src/mathematics/` and `src/visualisation/` by translating external payloads through `src/schemas/`.
