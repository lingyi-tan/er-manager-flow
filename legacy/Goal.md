I want to create a web application which is based on the ER data, which I have put a sample dataset in the folder sample_data. the tool should be able to achieve the following goals:

1. My ERs: each team member would be able to have a view of their ERs (for which they are either an owner or a collaborator), they can update the status of the ER, including start / end date, percentage of time spent on the ER this week, and general sentiments of the engagement as well as some free style comments. 
The goal of this view is for the team members to keep track of their ERs and help them to update the status of the ERs.

2. Resource Gant chart: the manager would be able to have a consolidated view of the ER and the team's engagement, in order to get statistics including: 
    - total number of ER in flight, and linked opportunity & workload values 
    - total number of ER in pipeline (next 4 weeks), and linked opportunity & workload values 
    - total number of ER completed (Year to date), and linked opportunity & workload values 
    - Productivity of each team member, calculated as the total percentage of time spent on ERs this week, and of the next four weeks
    - Total opportunity value and workload linked to each team member (there will be double counting if the ER is linked to multiple team members, which is expected)
The goal of this view is to get a high level overview of the team's engagement and productivity, so as to plan for incoming work (staff. team members on ERs) and identify risks

3. ER dashboard: The manager will be able to have a consolidated view of ERs, each should include: 
    - ER title, short description, status, start date, end date, 
    - Opportunity value and workload linked to this ER
    - Description of the use cases / business problem to solve / business value
    - Technical description of the use cases, indicator of complexity and effort required
    - C-suites level of engagement, whether CXO will join weekly / demos, what's the timeline on the C-level
    - Google's senior support, is it sponsored by Susara, Arni, OP, TK or other Director / VP / SVP
    - Team members assigned to this ER, the teams (CE, FSR, PSO, Partner, etc.) which are collaborating on this ER, the roles and responsibilities of each team member. 
    - Path to production, whether PSO / Partner is involved to take over the ER after the FSA team's engagement
    - FSA's engagement level, whether we do more consulting or hands on implementation
    - Is there legal blockers
    - Rank priority of ERs

The goal of this view is to get a an overview of all ERs, so as to better prioritize among the ERs and plan for incoming work (staff. team members on ERs) and identify risks


Work flow: 
1. The manager should start with the ER dashboard, browse through the incoming ERs, and make changes to the ERs priority (change the ranks)
2. The managers will have the gant chart of the Team's productivity side by side with the ER dashboard, so as to make decision on who can be staffed on which ERs, and for how long. (the team settings)
3. The manager will then go through the in flight ERs, and check on the status (surface up the ERs which are at risk, or need attention from manager, for example if the team member has raise flag, or logged in more than 100% of their time or if it is over time) and then schedule a meeting with the team member to discuss and resolve the issues.
4. The manager will then look at how much opportunity value and workload is linked to each team member, and make sure that the team members are working on the right ERs.
