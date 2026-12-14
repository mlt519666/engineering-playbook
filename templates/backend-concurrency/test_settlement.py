import sqlite3
import tempfile
import unittest
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from settlement import SCHEMA,settle

class SettlementTest(unittest.TestCase):
    def test_retry_conflict_and_new_round(self):
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript(SCHEMA)
            self.assertFalse(settle(db,'round-a','principal',2)['replay'])
            self.assertTrue(settle(db,'round-a','principal',2)['replay'])
            with self.assertRaises(ValueError): settle(db,'round-a','principal',3)
            self.assertFalse(db.in_transaction)
            settle(db,'round-b','principal',2)
            self.assertEqual(db.execute('SELECT units FROM balance').fetchone()[0],4)

    def test_competing_duplicates_apply_once(self):
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/'test.sqlite'
            with closing(sqlite3.connect(path)) as db:
                db.execute('PRAGMA journal_mode=WAL')
                db.executescript(SCHEMA)
            def one(_):
                with closing(sqlite3.connect(path,timeout=5)) as db:
                    return settle(db,'same-event','same-principal',1)['replay']
            with ThreadPoolExecutor(max_workers=8) as pool:
                replay=list(pool.map(one,range(32)))
            self.assertEqual(replay.count(False),1)
            with closing(sqlite3.connect(path)) as db:
                self.assertEqual(db.execute('SELECT units FROM balance').fetchone()[0],1)
                self.assertEqual(db.execute('SELECT count(*) FROM ledger').fetchone()[0],1)

if __name__=='__main__': unittest.main()
