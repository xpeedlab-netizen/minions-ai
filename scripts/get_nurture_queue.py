#!/usr/bin/env python3
"""
Nurture Queue Engine
Identifies overdue and most neglected leads from daily_outreach_engagement_log.csv
and outputs a prioritized list for daily follow-up and engagement.
"""

import csv
import sys
import os
from datetime import datetime

TODAY_STR = '2026-11-05'

def get_nurture_queue(limit=10):
    today = datetime.strptime(TODAY_STR, '%Y-%m-%d')
    leads = {}
    
    csv_path = 'outreach/daily_outreach_engagement_log.csv'
    if not os.path.exists(csv_path):
        csv_path = 'daily_outreach_engagement_log.csv'
    
    with open(csv_path, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            name = row['CXO / Lead Name'].strip()
            comp = row['Company Name'].strip()
            title = row['Title'].strip()
            dt_str = row['Date'].strip()
            action = row['Action Taken'].strip()
            status = row['Status'].strip()
            li = row['LinkedIn Profile'].strip()
            due_str = row['Next Follow-up Due'].strip()
            tier = row.get('Tier / Type', '').strip()
            
            if name not in leads:
                leads[name] = {
                    'name': name,
                    'title': title,
                    'company': comp,
                    'tier': tier,
                    'first_date': dt_str,
                    'last_date': dt_str,
                    'touches': 0,
                    'actions': [],
                    'status': status,
                    'profile': li,
                    'due': due_str
                }
            leads[name]['last_date'] = dt_str
            leads[name]['touches'] += 1
            leads[name]['actions'].append(action)
            leads[name]['status'] = status
            leads[name]['due'] = due_str

    queue = []
    for name, d in leads.items():
        try:
            last_dt = datetime.strptime(d['last_date'], '%Y-%m-%d')
            days_since = (today - last_dt).days
        except Exception:
            days_since = 999

        try:
            due_dt = datetime.strptime(d['due'], '%Y-%m-%d')
            is_overdue = due_dt <= today
            days_overdue = (today - due_dt).days
        except Exception:
            is_overdue = False
            days_overdue = -999

        # Score priority: lower touches + higher days_since + higher days_overdue
        priority_score = (days_since * 3) + (days_overdue * 2) - (d['touches'] * 15)
        
        queue.append({
            'name': name,
            'title': d['title'],
            'company': d['company'],
            'tier': d['tier'],
            'touches': d['touches'],
            'first_date': d['first_date'],
            'last_date': d['last_date'],
            'due': d['due'],
            'days_since': days_since,
            'days_overdue': days_overdue,
            'profile': d['profile'],
            'status': d['status'],
            'priority_score': priority_score
        })

    # Sort descending by priority score
    queue.sort(key=lambda x: x['priority_score'], reverse=True)
    return queue[:limit]

if __name__ == '__main__':
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    results = get_nurture_queue(limit)
    print(f"=== TOP {limit} NEGLECTED LEADS REQUIRING NURTURING ===")
    for i, lead in enumerate(results, 1):
        print(f"\n{i}. {lead['name']} ({lead['title']} @ {lead['company']})")
        print(f"   Touches: {lead['touches']} | Last Touch: {lead['last_date']} ({lead['days_since']}d ago) | Due: {lead['due']} ({lead['days_overdue']}d overdue)")
        print(f"   Profile: https://{lead['profile'].replace('https://', '').replace('http://', '')}")
        print(f"   Current Status: {lead['status']}")
