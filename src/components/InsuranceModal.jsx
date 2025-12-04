import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { db } from '../lib/supabase';
import './Management.css';

const InsuranceModal = ({ patient, onClose }) => {
    const [insurances, setInsurances] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        provider_name: '',
        policy_number: '',
        group_number: '',
        effective_date: '',
        expiration_date: ''
    });

    useEffect(() => {
        loadInsurances();
    }, [patient.id]);

    const loadInsurances = async () => {
        try {
            setIsLoading(true);
            const data = await db.getPatientInsurance(patient.id);
            setInsurances(data);
        } catch (error) {
            console.error('Error loading insurance:', error);
            Swal.fire('Error', 'Failed to load insurance details', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await db.updatePatientInsurance(editingId, formData);
                Swal.fire({
                    title: 'Updated!',
                    text: 'Insurance policy updated successfully',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                await db.addPatientInsurance({
                    ...formData,
                    patient_id: patient.id
                });
                Swal.fire({
                    title: 'Added!',
                    text: 'Insurance policy added successfully',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
            setFormData({
                provider_name: '',
                policy_number: '',
                group_number: '',
                effective_date: '',
                expiration_date: ''
            });
            setEditingId(null);
            loadInsurances();
        } catch (error) {
            console.error('Error saving insurance:', error);
            Swal.fire('Error', 'Failed to save insurance details', 'error');
        }
    };

    const handleEdit = (insurance) => {
        setEditingId(insurance.id);
        setFormData({
            provider_name: insurance.provider_name,
            policy_number: insurance.policy_number || '',
            group_number: insurance.group_number || '',
            effective_date: insurance.effective_date || '',
            expiration_date: insurance.expiration_date || ''
        });
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Delete Policy?',
            text: 'Are you sure you want to delete this insurance policy?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await db.deletePatientInsurance(id);
                loadInsurances();
                Swal.fire({
                    title: 'Deleted!',
                    text: 'Insurance policy deleted successfully',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Error deleting insurance:', error);
                Swal.fire('Error', 'Failed to delete insurance policy', 'error');
            }
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({
            provider_name: '',
            policy_number: '',
            group_number: '',
            effective_date: '',
            expiration_date: ''
        });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '800px' }}>
                <div className="modal-header">
                    <h3>Insurance Management - {patient.name}</h3>
                    <button className="btn-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body" style={{ padding: '1.5rem' }}>
                    {/* Add/Edit Form */}
                    <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ marginTop: 0, marginBottom: '1rem', color: '#1e293b' }}>
                            {editingId ? 'Edit Insurance Policy' : 'Add New Insurance Policy'}
                        </h4>
                        <form onSubmit={handleSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Insurance Provider *</label>
                                    <input
                                        type="text"
                                        name="provider_name"
                                        className="form-input"
                                        value={formData.provider_name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="e.g. Blue Cross Blue Shield"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Policy Number</label>
                                    <input
                                        type="text"
                                        name="policy_number"
                                        className="form-input"
                                        value={formData.policy_number}
                                        onChange={handleInputChange}
                                        placeholder="Policy ID"
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Group Number</label>
                                    <input
                                        type="text"
                                        name="group_number"
                                        className="form-input"
                                        value={formData.group_number}
                                        onChange={handleInputChange}
                                        placeholder="Group ID"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Effective Date</label>
                                    <input
                                        type="date"
                                        name="effective_date"
                                        className="form-input"
                                        value={formData.effective_date}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Expiration Date</label>
                                    <input
                                        type="date"
                                        name="expiration_date"
                                        className="form-input"
                                        value={formData.expiration_date}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            <div className="form-actions" style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="btn-save">
                                    {editingId ? 'Update Policy' : 'Add Policy'}
                                </button>
                                {editingId && (
                                    <button type="button" className="btn-cancel" onClick={handleCancelEdit}>
                                        Cancel Edit
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Insurance List */}
                    <h4 style={{ marginBottom: '1rem', color: '#1e293b' }}>Existing Policies</h4>
                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</div>
                    ) : insurances.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', background: '#f1f5f9', borderRadius: '8px', color: '#64748b' }}>
                            No insurance policies found for this patient.
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Provider</th>
                                        <th>Policy #</th>
                                        <th>Group #</th>
                                        <th>Effective</th>
                                        <th>Expires</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {insurances.map(ins => (
                                        <tr key={ins.id} style={editingId === ins.id ? { background: '#eff6ff' } : {}}>
                                            <td style={{ fontWeight: '600' }}>{ins.provider_name}</td>
                                            <td>{ins.policy_number || '-'}</td>
                                            <td>{ins.group_number || '-'}</td>
                                            <td>{ins.effective_date || '-'}</td>
                                            <td>{ins.expiration_date || '-'}</td>
                                            <td className="actions-cell">
                                                <button
                                                    className="btn-icon btn-edit"
                                                    onClick={() => handleEdit(ins)}
                                                    title="Edit"
                                                >
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                                    </svg>
                                                </button>
                                                <button
                                                    className="btn-icon btn-delete"
                                                    onClick={() => handleDelete(ins.id)}
                                                    title="Delete"
                                                >
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                        <line x1="10" y1="11" x2="10" y2="17"></line>
                                                        <line x1="14" y1="11" x2="14" y2="17"></line>
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InsuranceModal;
