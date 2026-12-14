"""SQLite transaction primitive, not an HTTP service. Caller verifies identity,
event ownership and allowed delta. One idle connection per call/thread.
No external calls while the transaction is open. Amounts are integer units.
"""
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS balance(principal_id TEXT PRIMARY KEY, units INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ledger(
  event_id TEXT NOT NULL, principal_id TEXT NOT NULL, delta INTEGER NOT NULL,
  PRIMARY KEY(event_id,principal_id));
"""

def settle(connection: sqlite3.Connection, event_id: str, principal_id: str, delta: int):
    if connection.in_transaction:
        raise ValueError('Requires idle connection')
    if not event_id or not principal_id or type(delta) is not int:
        raise ValueError('Invalid trusted settlement')
    connection.execute('BEGIN IMMEDIATE')
    try:
        old = connection.execute('SELECT delta FROM ledger WHERE event_id=? AND principal_id=?',
                                 (event_id, principal_id)).fetchone()
        if old:
            if old[0] != delta:
                raise ValueError('Idempotency key reused with different payload')
            replay = True
        else:
            connection.execute('INSERT INTO ledger VALUES (?,?,?)', (event_id,principal_id,delta))
            connection.execute('INSERT INTO balance VALUES (?,?) ON CONFLICT(principal_id) '
                               'DO UPDATE SET units=units+excluded.units', (principal_id,delta))
            replay = False
        connection.commit()
        return {'event_id':event_id, 'principal_id':principal_id, 'delta':delta, 'replay':replay}
    except BaseException:
        connection.rollback()
        raise
