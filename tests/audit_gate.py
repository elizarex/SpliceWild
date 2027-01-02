import unittest, subprocess, sys, os, pathlib
class Gate(unittest.TestCase):
    def run_case(self,name,tag,**env):
        r=subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name("qa_all.py")),name],env=dict(os.environ,**env),capture_output=True,text=True)
        self.assertNotEqual(r.returncode,0)
        self.assertIn(tag,r.stdout+r.stderr)
    def test_empty(self):self.run_case("typo","UNKNOWN")
    def test_timeout(self):self.run_case("opening","INCOMPLETE",LIMIT="0")
    def test_missing(self):self.run_case("old","INCOMPLETE",QA_LEGACY="missing-folder")
    def test_infra(self):self.run_case("opening","INFRA",QA_BROWSER="not-a-browser")
unittest.main()
