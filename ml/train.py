"""Reproducible synthetic-data classifier benchmark, not real-world fraud validation."""
import json,time
from pathlib import Path
import numpy as np
from sklearn.model_selection import GroupShuffleSplit
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.metrics import precision_score, recall_score, f1_score, roc_auc_score, average_precision_score, confusion_matrix, brier_score_loss
from sklearn.preprocessing import StandardScaler
rng=np.random.default_rng(42)
n=8000
groups=np.repeat(np.arange(2000),4)
x=np.column_stack([rng.beta(1.3,5,n),rng.poisson(1.5,n),rng.uniform(0,1,n),rng.binomial(1,.09,n),rng.binomial(1,.13,n),rng.uniform(0,1,n)])
logits=-4+3*x[:,0]+.44*x[:,1]+1.5*x[:,2]+3.6*x[:,3]+1.6*x[:,4]+.7*x[:,5]
y=rng.binomial(1,1/(1+np.exp(-logits)))
tr,te=next(GroupShuffleSplit(n_splits=1,test_size=.25,random_state=42).split(x,y,groups))
sc=StandardScaler().fit(x[tr]); z=sc.transform(x)
models={'Logistic regression':LogisticRegression(max_iter=500,random_state=42),'Random forest':RandomForestClassifier(n_estimators=80,max_depth=7,random_state=42,n_jobs=2)}
results={}
for name,m in models.items():
 m.fit(z[tr],y[tr]); t=time.perf_counter(); p=m.predict_proba(z[te])[:,1]; latency=(time.perf_counter()-t)*1000/len(te); pred=(p>=.5).astype(int)
 results[name]={'precision':precision_score(y[te],pred,zero_division=0),'recall':recall_score(y[te],pred),'f1':f1_score(y[te],pred),'roc_auc':roc_auc_score(y[te],p),'pr_auc':average_precision_score(y[te],p),'brier':brier_score_loss(y[te],p),'confusion':confusion_matrix(y[te],pred).tolist(),'inference_ms_per_row':latency}
m=models['Logistic regression']; iso=IsolationForest(n_estimators=60,random_state=42).fit(z[tr]); anomaly_fraction=float((iso.predict(z[te])==-1).mean())
out={'version':'rg-logistic-synthetic-1','dataset':'Synthetic, generated with seed 42; not externally validated','rows':n,'train':len(tr),'test':len(te),'positive_rate':float(y.mean()),'features':['return_ratio','recent_returns','refund_ratio','duplicate_evidence','contradiction','amount_scaled'],'mean':sc.mean_.tolist(),'scale':sc.scale_.tolist(),'coefficients':m.coef_[0].tolist(),'intercept':float(m.intercept_[0]),'metrics':results,'anomaly_benchmark':{'algorithm':'Isolation Forest','flagged_fraction':anomaly_fraction,'deployed':False},'deployment_choice':'Logistic regression: portable and interpretable; threshold illustrative.'}
Path('ml/model.json').write_text(json.dumps(out,indent=2)); print(json.dumps(results,indent=2))
