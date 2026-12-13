import os
import uuid
from datetime import date, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

# Every test run gets an isolated persistent DB, never the user's runtime database.
TEST_DB = Path('/tmp') / f'barberhub-tests-{uuid.uuid4().hex}.db'
os.environ['BARBERHUB_DATABASE_URL'] = f'sqlite:///{TEST_DB}'
os.environ['BARBERHUB_SECURE_COOKIE'] = '0'

from fastapi.testclient import TestClient
from app.main import app


def test_health_and_tenant_catalog():
    with TestClient(app) as client:
        health = client.get('/api/health')
        assert health.status_code == 200
        assert health.json()['status'] == 'ok'
        response = client.get('/api/tenants')
        assert response.status_code == 200
        assert response.json()['total'] >= 3
        assert {x['slug'] for x in response.json()['items']} >= {'black-label', 'norte-26', 'la-navaja'}


def login(client, email='dueno@norte26.mx'):
    response = client.post('/api/auth/login', json={'email': email, 'password': 'Demo123!'})
    assert response.status_code == 200, response.text
    return response.json()


def test_login_and_tenant_isolation():
    with TestClient(app) as client:
        signed_in = login(client)
        assert signed_in['user']['email'] == 'dueno@norte26.mx'
        norte_id = next(m['tenant_id'] for m in signed_in['user']['memberships'] if m['tenant_slug'] == 'norte-26')
        public = client.get('/api/tenants')
        black_label_id = next(t['id'] for t in public.json()['items'] if t['slug'] == 'black-label')
        assert client.get(f'/api/dashboard?tenant_id={norte_id}').status_code == 200
        cross_tenant = client.get(f'/api/dashboard?tenant_id={black_label_id}')
        assert cross_tenant.status_code == 403


def find_available_slot(client, slug='black-label'):
    detail = client.get(f'/api/tenants/{slug}').json()
    service = detail['services'][0]
    barber = next(b for b in detail['barbers'] if service['id'] in b['service_ids'])
    branch_id = detail['branches'][0]['id']
    today = date.today()
    for offset in range(1, 16):
        day = today + timedelta(days=offset)
        if day.weekday() == 0:
            continue
        availability = client.get(
            f"/api/tenants/{detail['id']}/availability",
            params={'branch_id': branch_id, 'service_id': service['id'], 'barber_id': barber['id'], 'day': day.isoformat()},
        )
        assert availability.status_code == 200, availability.text
        if availability.json()['slots']:
            return detail, service, barber, branch_id, availability.json()['slots'][0]
    raise AssertionError('Could not find an available slot in the next 15 days')


def booking_payload(detail, service, barber, branch_id, slot, key, email='smoke@example.com'):
    return {
        'tenant_slug': detail['slug'], 'branch_id': branch_id,
        'service_id': service['id'], 'barber_id': barber['id'],
        'starts_at': slot['starts_at'], 'customer_name': 'Cliente de prueba',
        'customer_email': email, 'customer_phone': '+52 771 555 1212',
        'notes': 'Prueba automatizada', 'idempotency_key': key,
    }


def test_booking_is_persisted_and_duplicate_slot_is_rejected():
    with TestClient(app) as client:
        detail, service, barber, branch_id, slot = find_available_slot(client)
        payload = booking_payload(detail, service, barber, branch_id, slot, 'test-booking-' + uuid.uuid4().hex)
        first = client.post('/api/appointments', json=payload)
        assert first.status_code == 201, first.text
        appointment = first.json()['appointment']
        assert appointment['status'] == 'confirmed'
        assert appointment['service_name'] == service['name']
        assert appointment['public_code'].startswith('BH-')

        replay = client.post('/api/appointments', json=payload)
        assert replay.status_code == 201, replay.text
        assert replay.json()['replayed'] is True
        assert replay.json()['appointment']['id'] == appointment['id']

        payload2 = booking_payload(detail, service, barber, branch_id, slot, 'another-key-' + uuid.uuid4().hex, email='different@example.com')
        conflict = client.post('/api/appointments', json=payload2)
        assert conflict.status_code == 409, conflict.text


def test_owner_can_create_service_with_csrf():
    with TestClient(app) as client:
        signed_in = login(client)
        tenant_id = signed_in['user']['memberships'][0]['tenant_id']
        headers = {'X-CSRF-Token': signed_in['csrf_token']}
        created = client.post(f'/api/services?tenant_id={tenant_id}', headers=headers, json={
            'name': 'Servicio de prueba', 'description': 'Servicio desde test',
            'price_mxn': 123, 'duration_minutes': 30, 'buffer_minutes': 5,
            'category': 'Corte', 'active': True,
        })
        assert created.status_code == 201, created.text
        assert created.json()['service']['price_mxn'] == 123


def test_missing_csrf_is_rejected_for_mutation():
    with TestClient(app) as client:
        login(client)
        response = client.post('/api/services?tenant_id=2', json={
            'name': 'Sin CSRF', 'description': '', 'price_mxn': 100,
            'duration_minutes': 20, 'buffer_minutes': 0, 'category': 'Corte', 'active': True,
        })
        assert response.status_code == 403


def tenant_by_slug(client, slug):
    response = client.get('/api/tenants')
    assert response.status_code == 200
    return next(item for item in response.json()['items'] if item['slug'] == slug)


def test_owner_can_update_working_hours_and_close_a_day():
    with TestClient(app) as client:
        signed_in = login(client)
        tenant_id = next(m['tenant_id'] for m in signed_in['user']['memberships'] if m['tenant_slug'] == 'norte-26')
        detail = client.get('/api/tenants/norte-26').json()
        headers = {'X-CSRF-Token': signed_in['csrf_token']}
        barber = detail['barbers'][0]
        branch_id = detail['branches'][0]['id']
        update = client.put(f'/api/working-hours?tenant_id={tenant_id}', headers=headers, json={
            'branch_id': branch_id, 'barber_id': barber['id'], 'weekday': 4,
            'start_time': '09:00', 'end_time': '18:00',
            'break_start_time': '13:00', 'break_end_time': '14:00',
        })
        assert update.status_code == 200, update.text
        rows = client.get(f'/api/working-hours?tenant_id={tenant_id}').json()['items']
        row = next(x for x in rows if x['barber_id'] == barber['id'] and x['weekday'] == 4)
        assert (row['start_time'], row['end_time']) == ('09:00', '18:00')
        assert (row['break_start_time'], row['break_end_time']) == ('13:00', '14:00')

        closed = client.put(f'/api/working-hours?tenant_id={tenant_id}', headers=headers, json={
            'branch_id': branch_id, 'barber_id': barber['id'], 'weekday': 4,
            'start_time': None, 'end_time': None,
            'break_start_time': None, 'break_end_time': None,
        })
        assert closed.status_code == 200, closed.text
        rows = client.get(f'/api/working-hours?tenant_id={tenant_id}').json()['items']
        assert not any(x['barber_id'] == barber['id'] and x['weekday'] == 4 for x in rows)


def test_customer_can_review_only_a_completed_appointment():
    with TestClient(app) as client:
        customer_session = login(client, 'cliente@barberhub.mx')
        detail, service, barber, branch_id, slot = find_available_slot(client, 'norte-26')
        body = booking_payload(detail, service, barber, branch_id, slot, 'review-booking-' + uuid.uuid4().hex, email='cliente@barberhub.mx')
        created = client.post('/api/appointments', json=body, headers={'X-CSRF-Token': customer_session['csrf_token']})
        assert created.status_code == 201, created.text
        appointment_id = created.json()['appointment']['id']

        premature = client.post(f'/api/appointments/{appointment_id}/review', json={'rating': 5, 'comment': 'Excelente atención'}, headers={'X-CSRF-Token': customer_session['csrf_token']})
        assert premature.status_code == 409

        owner_session = login(client, 'dueno@norte26.mx')
        completed = client.patch(f'/api/appointments/{appointment_id}/status', headers={'X-CSRF-Token': owner_session['csrf_token']}, json={'status': 'completed'})
        assert completed.status_code == 200, completed.text

        customer_session = login(client, 'cliente@barberhub.mx')
        reviewed = client.post(f'/api/appointments/{appointment_id}/review', json={'rating': 5, 'comment': 'Excelente atención y gran acabado.'}, headers={'X-CSRF-Token': customer_session['csrf_token']})
        assert reviewed.status_code == 201, reviewed.text
        duplicate = client.post(f'/api/appointments/{appointment_id}/review', json={'rating': 4, 'comment': 'Otra reseña válida.'}, headers={'X-CSRF-Token': customer_session['csrf_token']})
        assert duplicate.status_code == 409
        public_detail = client.get('/api/tenants/norte-26').json()
        assert any(r['comment'] == 'Excelente atención y gran acabado.' for r in public_detail['recent_reviews'])


def test_gallery_upload_is_owner_only_and_file_is_removable():
    from io import BytesIO
    from PIL import Image
    with TestClient(app) as client:
        signed_in = login(client)
        tenant_id = next(m['tenant_id'] for m in signed_in['user']['memberships'] if m['tenant_slug'] == 'norte-26')
        # Generate a valid 1x1 PNG; the API also validates the decoded image structure.
        buffer = BytesIO()
        Image.new('RGB', (1, 1), (201, 135, 90)).save(buffer, format='PNG')
        png = buffer.getvalue()
        upload = client.post(
            f'/api/gallery?tenant_id={tenant_id}',
            headers={'X-CSRF-Token': signed_in['csrf_token']},
            data={'title': 'Corte de prueba', 'alt_text': 'Miniatura de prueba'},
            files={'file': ('test.png', png, 'image/png')},
        )
        assert upload.status_code == 201, upload.text
        item = upload.json()['item']
        public_gallery = client.get(f'/api/gallery?tenant_id={tenant_id}').json()['items']
        assert any(x['id'] == item['id'] for x in public_gallery)
        removed = client.delete(f"/api/gallery/{item['id']}?tenant_id={tenant_id}", headers={'X-CSRF-Token': signed_in['csrf_token']})
        assert removed.status_code == 200, removed.text
        after_delete = client.get(f'/api/gallery?tenant_id={tenant_id}').json()['items']
        assert all(x['id'] != item['id'] for x in after_delete)


def test_platform_admin_creates_tenant_and_owner_account():
    with TestClient(app) as client:
        admin_session = login(client, 'admin@barberhub.mx')
        slug = 'demo-' + uuid.uuid4().hex[:8]
        owner_email = f'owner-{uuid.uuid4().hex[:8]}@example.com'
        response = client.post('/api/tenants', headers={'X-CSRF-Token': admin_session['csrf_token']}, json={
            'name': 'Barbería recién creada', 'slug': slug, 'city': 'Pachuca',
            'address': 'Avenida de prueba 123, Pachuca, Hidalgo',
            'owner_name': 'Propietario de prueba', 'owner_email': owner_email,
            'timezone': 'America/Mexico_City', 'tagline': 'Tu estilo, a tu manera.',
            'description': 'Tenant creado durante pruebas automatizadas.',
        })
        assert response.status_code == 201, response.text
        result = response.json()
        assert result['tenant']['slug'] == slug
        assert len(result['temporary_password']) >= 12
        new_owner = client.post('/api/auth/login', json={'email': owner_email, 'password': result['temporary_password']})
        assert new_owner.status_code == 200, new_owner.text
        assert any(m['tenant_slug'] == slug and m['role'] == 'owner' for m in new_owner.json()['user']['memberships'])


def test_new_barber_account_is_provisioned_with_limited_permissions():
    with TestClient(app) as client:
        owner_session = login(client, 'dueno@norte26.mx')
        tenant_id = next(m['tenant_id'] for m in owner_session['user']['memberships'] if m['tenant_slug'] == 'norte-26')
        detail = client.get('/api/tenants/norte-26').json()
        email = f"barber-{uuid.uuid4().hex[:8]}@example.com"
        response = client.post(
            f"/api/barbers?tenant_id={tenant_id}&branch_id={detail['branches'][0]['id']}",
            headers={'X-CSRF-Token': owner_session['csrf_token']},
            json={
                'name': 'Barbero recién incorporado', 'title': 'Barbero', 'bio': 'Perfil desde test',
                'specialties': 'Fade, tijera', 'experience_years': 2,
                'service_ids': [detail['services'][0]['id']], 'account_email': email,
            },
        )
        assert response.status_code == 201, response.text
        result = response.json()
        assert result['barber']['name'] == 'Barbero recién incorporado'
        assert result['account_credentials']['email'] == email
        assert len(result['account_credentials']['temporary_password']) >= 12

        barber_session = client.post('/api/auth/login', json={
            'email': email, 'password': result['account_credentials']['temporary_password'],
        })
        assert barber_session.status_code == 200, barber_session.text
        membership = next(m for m in barber_session.json()['user']['memberships'] if m['tenant_slug'] == 'norte-26')
        assert membership['role'] == 'barber'
        assert membership['barber_name'] == 'Barbero recién incorporado'
        denied = client.post(
            f'/api/services?tenant_id={tenant_id}',
            headers={'X-CSRF-Token': barber_session.json()['csrf_token']},
            json={'name': 'Servicio no autorizado', 'description': '', 'price_mxn': 100, 'duration_minutes': 30, 'buffer_minutes': 0, 'category': 'Corte', 'active': True},
        )
        assert denied.status_code == 403, denied.text


def test_guest_booking_cannot_be_claimed_or_cancelled_by_matching_email():
    with TestClient(app) as client:
        detail, service, barber, branch_id, slot = find_available_slot(client, 'black-label')
        payload = booking_payload(detail, service, barber, branch_id, slot, 'guest-' + uuid.uuid4().hex, email='cliente@barberhub.mx')
        guest_booking = client.post('/api/appointments', json=payload)
        assert guest_booking.status_code == 201, guest_booking.text
        appointment_id = guest_booking.json()['appointment']['id']

        customer_session = login(client, 'cliente@barberhub.mx')
        my_appointments = client.get('/api/my-appointments').json()['items']
        assert all(item['id'] != appointment_id for item in my_appointments)
        cancel_attempt = client.post(
            f'/api/my-appointments/{appointment_id}/cancel',
            headers={'X-CSRF-Token': customer_session['csrf_token']}, json={},
        )
        assert cancel_attempt.status_code == 404, cancel_attempt.text
