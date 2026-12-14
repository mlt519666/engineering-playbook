"""Minimal SQLite allocation primitive. Supply a verified principal and idle connection."""
import secrets
import sqlite3

SCHEMA = """
CREATE TABLE resource(id TEXT PRIMARY KEY, remaining INTEGER NOT NULL CHECK(remaining >= 0));
CREATE TABLE allocation(
    resource_id TEXT NOT NULL REFERENCES resource(id),
    principal_id TEXT NOT NULL,
    receipt TEXT NOT NULL UNIQUE,
    PRIMARY KEY(resource_id, principal_id)
);
"""


def allocate(connection: sqlite3.Connection, resource_id: str, principal_id: str):
    if connection.in_transaction:
        raise ValueError("Allocation requires an idle connection")
    connection.execute("BEGIN IMMEDIATE")
    try:
        existing = connection.execute(
            "SELECT receipt FROM allocation WHERE resource_id=? AND principal_id=?",
            (resource_id, principal_id),
        ).fetchone()
        if existing:
            result = (200, {"receipt": existing[0], "replay": True})
        else:
            update = connection.execute(
                "UPDATE resource SET remaining=remaining-1 WHERE id=? AND remaining>0",
                (resource_id,),
            )
            if update.rowcount:
                receipt = secrets.token_urlsafe(24)
                connection.execute(
                    "INSERT INTO allocation VALUES (?, ?, ?)",
                    (resource_id, principal_id, receipt),
                )
                result = (200, {"receipt": receipt, "replay": False})
            else:
                result = (409, {"error": "Resource unavailable"})
        connection.commit()
        return result
    except BaseException:
        connection.rollback()
        raise
