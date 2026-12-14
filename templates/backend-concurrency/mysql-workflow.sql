-- MySQL 8.4 + InnoDB teaching schema. Use an isolated database for validation.
CREATE TABLE resource (
  resource_id VARCHAR(64) PRIMARY KEY,
  available BIGINT NOT NULL CHECK (available >= 0)
) ENGINE=InnoDB;

CREATE TABLE allocation (
  allocation_id CHAR(36) PRIMARY KEY,
  resource_id VARCHAR(64) NOT NULL,
  principal_id VARCHAR(64) NOT NULL,
  UNIQUE (resource_id, principal_id),
  FOREIGN KEY (resource_id) REFERENCES resource(resource_id)
) ENGINE=InnoDB;

CREATE TABLE operation_request (
  principal_id VARCHAR(64) NOT NULL,
  request_key VARCHAR(64) NOT NULL,
  payload_hash BINARY(32) NOT NULL,
  allocation_id CHAR(36) NOT NULL,
  PRIMARY KEY (principal_id, request_key),
  FOREIGN KEY (allocation_id) REFERENCES allocation(allocation_id)
) ENGINE=InnoDB;

CREATE TABLE event_inbox (
  event_id VARCHAR(64) PRIMARY KEY,
  payload_hash BINARY(32) NOT NULL,
  body JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE durable_task (
  task_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_id VARCHAR(64) NOT NULL UNIQUE,
  status VARCHAR(12) NOT NULL DEFAULT 'PENDING',
  attempt INT NOT NULL DEFAULT 0,
  next_run_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  FOREIGN KEY (event_id) REFERENCES event_inbox(event_id),
  CHECK (status IN ('PENDING','RETRY','DONE','DEAD')),
  INDEX (status, next_run_at, task_id)
) ENGINE=InnoDB;

-- Producer transaction: insert event_inbox and durable_task together.
-- On duplicate event_id, compare payload_hash; same hash replays, different
-- hash conflicts. Do not use INSERT IGNORE to hide payload replacement.
--
-- Local database-only consumer transaction:
-- SELECT task_id,event_id FROM durable_task
-- WHERE status IN ('PENDING','RETRY') AND next_run_at<=NOW(6)
-- ORDER BY next_run_at,task_id LIMIT 1 FOR UPDATE SKIP LOCKED;
-- Apply idempotent database effect and set DONE before COMMIT.
-- External effects require a different bounded lease/fencing protocol.
