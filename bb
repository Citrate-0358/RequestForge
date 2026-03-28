
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.0 Transitional//EN" >
<HTML>
	<HEAD>
		<title>Signup</title>
		<meta name="GENERATOR" Content="Microsoft Visual Studio .NET 7.1">
		<meta name="CODE_LANGUAGE" Content="C#">
		<meta name="vs_defaultClientScript" content="JavaScript">
		<meta name="vs_targetSchema" content="http://schemas.microsoft.com/intellisense/ie5">
		<LINK href="styles.css" type="text/css" rel="stylesheet">
	</HEAD>
	<body>
		<form name="Form1" method="post" action="Signup.aspx" id="Form1">
<div>
<input type="hidden" name="__EVENTTARGET" id="__EVENTTARGET" value="" />
<input type="hidden" name="__EVENTARGUMENT" id="__EVENTARGUMENT" value="" />
<input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="/wEPDwUKLTY0MzI4NjU4Mw9kFgICAQ9kFgICAQ9kFgQCAQ8WBB4EaHJlZgUKbG9naW4uYXNweB4JaW5uZXJodG1sBQVsb2dpbmQCAw8WBB8AZB4HVmlzaWJsZWhkZLWF2wpV006tz0eDdoKfDbx+i81I" />
</div>

<script type="text/javascript">
//<![CDATA[
var theForm = document.forms['Form1'];
if (!theForm) {
    theForm = document.Form1;
}
function __doPostBack(eventTarget, eventArgument) {
    if (!theForm.onsubmit || (theForm.onsubmit() != false)) {
        theForm.__EVENTTARGET.value = eventTarget;
        theForm.__EVENTARGUMENT.value = eventArgument;
        theForm.submit();
    }
}
//]]>
</script>


<div>

	<input type="hidden" name="__VIEWSTATEGENERATOR" id="__VIEWSTATEGENERATOR" value="36F90C25" />
	<input type="hidden" name="__EVENTVALIDATION" id="__EVENTVALIDATION" value="/wEWWgK42oW1DwLStq24BwK3jsrkBALF97vxAQK8zpzDCwKvztTwBAL4pJHDAgL4pJHDAgLdy+PoBQLdy+PoBQLdy5ePDQLdy5ePDQLdy4uiBgLdy4uiBgLdy7/5DwLdy7/5DwLdy9OdBwLdy9OdBwLdy8cwAt3LxzAC3cv71wkC3cv71wkC3cvv6gIC3cvv6gIC3cvD0w8C3cvD0w8C3cv39ggC3cv39ggCttLBnwoCttLBnwoCttL1sgMCttL1sgMCttLpyQwCttLpyQwCttKd7AUCttKd7AUCttKxgw0CttKxgw0CttKlpgYCttKlpgYCttLZ+g8CttLZ+g8CttLNkQcCttLNkQcCttKh+QUCttKh+QUCttLVnQ0CttLVnQ0Ci/mnBQKL+acFAov529kJAov529kJAov5z/wCAov5z/wCAov545MKAov545MKAov5l7YDAov5l7YDAov5i80MAov5i80MAov5v+AFAov5v+AFAov504QNAov504QNAov5h+wLAov5h+wLAov5u4MDAov5u4MDAryT58QJAryT58QJAryTm5sBAryTm5sBAryTj74KAryTj74KAryTo9UDAryTo9UDAryT1+kMAryT1+kMAryTy4wEAryTy4wEAryT/6MNAryT/6MNAryTk8YGAryTk8YGAryTx68DAryTx68DAryT+8IMAryT+8IMApG6xesPApG6xesPReO7cP3PfQ7ViyuF3aVF0sgrcys=" />
</div>
			
<TABLE id="Table1" cellSpacing="0" cellPadding="5" width="790" align="center" border="0">
	<TR>
		<TD style="COLOR: #e6dccf" bgColor="#806640" height="75"><a href="https://www.acunetix.com/"><IMG src="images/logo_acunetix.gif" align="absMiddle" border="0" alt="Acunetix website security"></a></TD>
		<TD style="FONT-WEIGHT: bold; FONT-SIZE: small; COLOR: #e6dccf" align="right" bgColor="#806640"
			height="75">Test Website for <a href="https://www.acunetix.com/vulnerability-scanner/">Acunetix Web Vulnerability Scanner</a></TD>
	</TR>
</TABLE>
<TABLE id="Table2" cellSpacing="0" cellPadding="5" width="790" align="center" border="0">
	<TR>
		<TD class="MenuBar" style="BORDER-LEFT: #806040 1px solid"><A class="menu" title="About" href="about.aspx">about</A>
			<A class="menu" title="Latest news" href="default.aspx">news</A> <a href="login.aspx" id="MainMenu1_lnkLog" class="menu" name="lnkLog">login</a>  <a href="Signup.aspx" id="MainMenu1_lnkSignup" class="menu" name="lnkSignup">
				signup</a> <A class="menu" title="Network scanner" href="https://www.acunetix.com/vulnerability-scanner/network-vulnerability-scanner/">network scanner</A>
				<A class="menu" title="Network vuln help" href="https://www.acunetix.com/blog/articles/network-vulnerability-assessment-gotchas-avoid/">network vuln help</A>
		</TD>
		<td class="MenuBar" align="right" width="50px">
			<A href="rssFeed.aspx"><IMG src="images/rss.gif" border="0"></A>
		</td>
	</TR>
</TABLE>

			<TABLE id="Table1" cellSpacing="0" cellPadding="10" width="790" align="center" border="0">
				<TR>
					<TD id="tdPageData" valign="top">
						<TABLE id="Table2" cellSpacing="0" cellPadding="10" width="300" border="0" class="FramedForm"
							align="center">
							<TR>
								<TD>Username:</TD>
								<TD>
									<input name="tbUsername" type="text" id="tbUsername" class="Login" /></TD>
							</TR>
							<TR>
								<TD>Password:</TD>
								<TD>
									<input name="tbPassword" type="password" id="tbPassword" class="Login" /></TD>
							</TR>
							<TR>
								<TD></TD>
								<TD align="right">
									<input type="submit" name="btnSignup" value="Sign me up" id="btnSignup" /></TD>
							</TR>
						</TABLE>
						<BR>
						
					</TD>

					<TD vAlign="top" width="200">
						<table id="RightPanel1_Calendar" class="Calendar" cellspacing="0" cellpadding="1" title="Calendar" border="0" style="background-color:#E6DCCF;border-width:1px;border-style:Solid;font-size:X-Small;border-collapse:collapse;">
	<tr><td colspan="7" style="background-color:#E6B873;"><table class="Calendar" cellspacing="0" border="0" style="font-size:X-Small;font-weight:bold;width:100%;border-collapse:collapse;">
		<tr><td style="width:15%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','V9528')" style="color:Black" title="Go to the previous month">&lt;</a></td><td align="center" style="width:70%;">March 2026</td><td align="right" style="width:15%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','V9587')" style="color:Black" title="Go to the next month">&gt;</a></td></tr>
	</table></td></tr><tr><th align="center" abbr="Sunday" scope="col">Sun</th><th align="center" abbr="Monday" scope="col">Mon</th><th align="center" abbr="Tuesday" scope="col">Tue</th><th align="center" abbr="Wednesday" scope="col">Wed</th><th align="center" abbr="Thursday" scope="col">Thu</th><th align="center" abbr="Friday" scope="col">Fri</th><th align="center" abbr="Saturday" scope="col">Sat</th></tr><tr><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9549')" style="color:Black" title="February 22">22</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9550')" style="color:Black" title="February 23">23</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9551')" style="color:Black" title="February 24">24</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9552')" style="color:Black" title="February 25">25</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9553')" style="color:Black" title="February 26">26</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9554')" style="color:Black" title="February 27">27</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9555')" style="color:Black" title="February 28">28</a></td></tr><tr><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9556')" style="color:Black" title="March 01">1</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9557')" style="color:Black" title="March 02">2</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9558')" style="color:Black" title="March 03">3</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9559')" style="color:Black" title="March 04">4</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9560')" style="color:Black" title="March 05">5</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9561')" style="color:Black" title="March 06">6</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9562')" style="color:Black" title="March 07">7</a></td></tr><tr><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9563')" style="color:Black" title="March 08">8</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9564')" style="color:Black" title="March 09">9</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9565')" style="color:Black" title="March 10">10</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9566')" style="color:Black" title="March 11">11</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9567')" style="color:Black" title="March 12">12</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9568')" style="color:Black" title="March 13">13</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9569')" style="color:Black" title="March 14">14</a></td></tr><tr><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9570')" style="color:Black" title="March 15">15</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9571')" style="color:Black" title="March 16">16</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9572')" style="color:Black" title="March 17">17</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9573')" style="color:Black" title="March 18">18</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9574')" style="color:Black" title="March 19">19</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9575')" style="color:Black" title="March 20">20</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9576')" style="color:Black" title="March 21">21</a></td></tr><tr><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9577')" style="color:Black" title="March 22">22</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9578')" style="color:Black" title="March 23">23</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9579')" style="color:Black" title="March 24">24</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9580')" style="color:Black" title="March 25">25</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9581')" style="color:Black" title="March 26">26</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9582')" style="color:Black" title="March 27">27</a></td><td align="center" style="border-color:#806640;width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9583')" style="color:Black" title="March 28">28</a></td></tr><tr><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9584')" style="color:Black" title="March 29">29</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9585')" style="color:Black" title="March 30">30</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9586')" style="color:Black" title="March 31">31</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9587')" style="color:Black" title="April 01">1</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9588')" style="color:Black" title="April 02">2</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9589')" style="color:Black" title="April 03">3</a></td><td align="center" style="width:14%;"><a href="javascript:__doPostBack('RightPanel1$Calendar','9590')" style="color:Black" title="April 04">4</a></td></tr>
</table><BR>
<a href="rssFeed.aspx">Get RSS feed</a>

					</TD>
				</TR>
				<TR>
					<TD colSpan="2">
					</TD>
				</TR>
			</TABLE>
		</form>
	</body>
	<div style="background-color:lightgray;width:40%;margin:auto;position:absolute;left:30%;bottom:2px;text-align:center;font-size:12px;padding:1px">
		<p style="padding-left:5%;padding-right:5%"><b>Warning</b>: This is not a blog. This is a test site for Acunetix. It is vulnerable to SQL Injections, Cross-site Scripting (XSS), and more. It was built using ASP.NET and it shows how bad programming leads to vulnerabilities. Do not visit the links in the comments. They are posted by malicious parties who are trying to exploit this site to their advantage. Comments are purged daily.</p>
	</div>
</HTML>
