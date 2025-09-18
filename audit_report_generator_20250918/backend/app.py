from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import subprocess
import os
import json
from datetime import datetime

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

@app.route('/generate-pdf', methods=['POST'])
def generate_pdf():
    try:
        report_data = request.json
        if not report_data:
            return jsonify({"error": "No report data provided"}), 400

        # Generate HTML content from report_data
        html_content = generate_report_html(report_data)

        # Save HTML to a temporary file
        temp_html_path = "temp_report.html"
        with open(temp_html_path, "w", encoding="utf-8") as f:
            f.write(html_content)

        # Generate PDF from HTML using wkhtmltopdf
        temp_pdf_path = "report.pdf"
        # Using a safe path for wkhtmltopdf
        wkhtmltopdf_cmd = [
            "wkhtmltopdf",
            "--enable-local-file-access", # Allow wkhtmltopdf to access local files (e.g., CSS)
            "--page-size", "A4",
            "--margin-top", "10mm",
            "--margin-bottom", "10mm",
            "--margin-left", "10mm",
            "--margin-right", "10mm",
            temp_html_path,
            temp_pdf_path
        ]
        
        process = subprocess.run(wkhtmltopdf_cmd, capture_output=True, text=True)

        if process.returncode != 0:
            print(f"wkhtmltopdf error: {process.stderr}")
            return jsonify({"error": "Failed to generate PDF", "details": process.stderr}), 500

        # Send the generated PDF file
        return send_file(temp_pdf_path, as_attachment=True, download_name=f"{report_data.get('nomRapport', 'audit_report')}.pdf")

    except Exception as e:
        print(f"Server error: {e}")
        return jsonify({"error": str(e)}), 500
    finally:
        # Clean up temporary files
        if os.path.exists(temp_html_path):
            os.remove(temp_html_path)
        if os.path.exists(temp_pdf_path):
            os.remove(temp_pdf_path)

def generate_report_html(report_data):
    # Basic HTML structure for the report
    periode_info = ""
    if report_data['periodeAudit'].get('dateDebut'):
        periode_info = " ({dateDebut} au {dateFin})".format(
            dateDebut=report_data['periodeAudit']['dateDebut'],
            dateFin=report_data['periodeAudit']['dateFin']
        )

    # Format date outside the f-string
    creation_date_formatted = datetime.fromisoformat(report_data['dateCreation'].replace('Z', '+00:00')).strftime('%d/%m/%Y %H:%M')
    report_title = report_data.get('nomRapport', 'Rapport d\'Audit')
    periode_type = report_data['periodeAudit']['type']

    html = """
    <!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <title>{report_title}</title>
        <style>
            body {{ font-family: Arial, sans-serif; margin: 20mm; }}
            h1 {{ color: #333; text-align: center; }}
            h2 {{ color: #555; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 20px; }}
            h3 {{ color: #777; margin-top: 15px; }}
            ul {{ list-style-type: none; padding: 0; }}
            li {{ margin-bottom: 5px; }}
            .section {{ margin-bottom: 20px; border: 1px solid #eee; padding: 15px; border-radius: 5px; }}
            .kpi, .point-fort, .bug, .amelioration {{ background-color: #f9f9f9; padding: 10px; margin-bottom: 10px; border-left: 3px solid #007bff; }}
            .bug {{ border-left: 3px solid #dc3545; }}
            .amelioration {{ border-left: 3px solid #ffc107; }}
            .header-info {{ text-align: right; font-size: 0.9em; color: #666; }}
        </style>
    </head>
    <body>
        <div class="header-info">
            Date de création: {creation_date_formatted}
            <br>
            Période d'audit: {periode_type}{periode_info}
        </div>
        <h1>{report_title}</h1>
    """.format(
        report_title=report_title,
        creation_date_formatted=creation_date_formatted,
        periode_type=periode_type,
        periode_info=periode_info
    )

    for axe in report_data.get('axesAudit', []):
        html += """
        <div class="section">
            <h2>{nomAxe}</h2>
            <p>{description}</p>
        """.format(
            nomAxe=axe.get('nomAxe', 'Axe Inconnu'),
            description=axe.get('description', '')
        )

        if axe.get('kpis'):
            html += "<h3>KPIs</h3><ul>"
            for kpi in axe['kpis']:
                html += "<li class='kpi'>{nom}: {valeur} {unite}</li>".format(
                    nom=kpi.get('nom', ''),
                    valeur=kpi.get('valeur', ''),
                    unite=kpi.get('unite', '')
                )
            html += "</ul>"

        if axe.get('pointsForts'):
            html += "<h3>Points Forts</h3><ul>"
            for pf in axe['pointsForts']:
                html += "<li class='point-fort'>{description}</li>".format(
                    description=pf.get('description', '')
                )
            html += "</ul>"

        if axe.get('bugs'):
            html += "<h3>Bugs</h3><ul>"
            for bug in axe['bugs']:
                html += """
                <li class='bug'>
                    <strong>Description:</strong> {description}<br>
                    <strong>Impact:</strong> {impact}, <strong>Criticité:</strong> {criticite}<br>
                    <strong>Recommandation:</strong> {recommandation}
                </li>
                """.format(
                    description=bug.get('description', ''),
                    impact=bug.get('impact', ''),
                    criticite=bug.get('criticite', ''),
                    recommandation=bug.get('recommandation', '')
                )
            html += "</ul>"

        if axe.get('propositionsAmelioration'):
            html += "<h3>Propositions d'Amélioration</h3><ul>"
            for prop in axe['propositionsAmelioration']:
                html += """
                <li class='amelioration'>
                    <strong>Description:</strong> {description}<br>
                    <strong>Priorité:</strong> {priorite}, <strong>Effort:</strong> {estimationEffort}
                </li>
                """.format(
                    description=prop.get('description', ''),
                    priorite=prop.get('priorite', ''),
                    estimationEffort=prop.get('estimationEffort', '')
                )
            html += "</ul>"
        html += "</div>" # Close section
    
    if report_data.get('elementsReassurance'):
        reassurance = report_data['elementsReassurance']
        html += """
        <div class="section">
            <h2>Éléments de Réassurance</h2>
            <ul>
        """
        if reassurance.get('temoignagesAvisClients'):
            html += "<li>Témoignages et avis clients: Oui</li>"
        if reassurance.get('certificationsLabelsQualite'):
            html += "<li>Certifications et labels de qualité: Oui</li>"
        if reassurance.get('politiqueConfidentialiteSecurite'):
            html += "<li>Politique de confidentialité et de sécurité: Oui</li>"
        if reassurance.get('autresElements'):
            html += "<li>Autres éléments: {autresElements}</li>".format(
                autresElements=reassurance['autresElements']
            )
        html += "</ul></div>"


    html += """
    </body>
    </html>
    """
    return html

if __name__ == '__main__':
    app.run(debug=True, port=5000)