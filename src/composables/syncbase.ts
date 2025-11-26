import { ref, computed, onMounted, onUnmounted, readonly } from 'vue'
import type { Device, Peer, SyncEngine, ConnectionStatus, SyncStatus } from '@lfh/ui/components/sync'

// Mock data for current node (sync engine)
const createMockCurrentNode = (): Device => ({
  id: 'node_clinic_main_001',
  label: 'MyCure Clinic Main System',
  status: 'connected',
  remoteAddr: '/ip4/192.168.1.100/tcp/4001',
  transportType: 'tcp',
})

// Mock data for peers with realistic healthcare scenarios
const createMockPeers = (): Peer[] => [
  {
    id: 'peer_backup_server_001',
    label: 'Backup Server',
    status: 'connected',
    remoteAddr: '/ip4/10.0.0.50/tcp/4001',
    transportType: 'tcp',
    syncStatus: 'synced',
    lastSyncAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
    downloadProgress: 100,
  },
  {
    id: 'peer_doctor_tablet_001',
    label: 'Dr. Smith Tablet',
    status: 'online',
    remoteAddr: '/ip4/192.168.1.150/tcp/4001',
    transportType: 'websockets',
    syncStatus: 'syncing-downstream',
    lastSyncAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2 minutes ago
    downloadProgress: 75,
  },
  {
    id: 'peer_nurse_mobile_001',
    label: 'Nurse Station Mobile',
    status: 'connecting',
    remoteAddr: '/ip4/192.168.1.200/tcp/4001',
    transportType: 'webrtc',
    syncStatus: 'syncing',
    lastSyncAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    downloadProgress: 45,
  },
  {
    id: 'peer_pharmacy_pos_001',
    label: 'Pharmacy POS Terminal',
    status: 'offline',
    remoteAddr: '/ip4/192.168.1.300/tcp/4001',
    transportType: 'tcp',
    syncStatus: 'synced',
    lastSyncAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    downloadProgress: 100,
  },
  {
    id: 'peer_lab_workstation_001',
    label: 'Laboratory Workstation',
    status: 'connected',
    remoteAddr: '/ip4/192.168.1.400/quic/4001',
    transportType: 'quic',
    syncStatus: 'syncing-upstream',
    lastSyncAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 minutes ago
    downloadProgress: 100,
  },
]

export function useSyncEngine() {
  // State
  const isLoading = ref(false)
  const isEngineRunning = ref(true)
  const currentNode = ref<Device>(createMockCurrentNode())
  const peers = ref<Peer[]>(createMockPeers())
  
  // Computed
  const syncEngine = computed<SyncEngine>(() => ({
    node: currentNode.value,
    peers: peers.value,
  }))
  
  const connectedPeers = computed(() => 
    peers.value.filter(peer => peer.status === 'connected' || peer.status === 'online')
  )
  
  const syncingPeers = computed(() => 
    peers.value.filter(peer => peer.syncStatus.includes('syncing'))
  )
  
  // Simulation intervals
  let statusUpdateInterval: ReturnType<typeof setInterval> | null = null
  let syncProgressInterval: ReturnType<typeof setInterval> | null = null
  
  // Simulate real-time status updates
  const startStatusSimulation = () => {
    statusUpdateInterval = setInterval(() => {
      peers.value.forEach((peer: Peer, index: number) => {
        // Randomly change connection status for some peers
        if (Math.random() < 0.1) { // 10% chance every 3 seconds
          const statuses: ConnectionStatus[] = ['connected', 'online', 'connecting', 'offline']
          const currentStatusIndex = statuses.indexOf(peer.status)
          const newStatusIndex = (currentStatusIndex + 1) % statuses.length
          peer.status = statuses[newStatusIndex]
          
          // Update sync status based on connection
          if (peer.status === 'offline') {
            peer.syncStatus = 'synced'
          } else if (peer.status === 'connecting') {
            peer.syncStatus = 'syncing'
          }
        }
      })
    }, 3000) // Every 3 seconds
  }
  
  // Simulate download progress for syncing peers
  const startSyncProgressSimulation = () => {
    syncProgressInterval = setInterval(() => {
      peers.value.forEach((peer: Peer) => {
        if (peer.syncStatus.includes('syncing') && peer.downloadProgress < 100) {
          const increment = Math.random() * 5 + 1 // 1-6% increment
          peer.downloadProgress = Math.min(100, peer.downloadProgress + increment)
          
          // Complete sync when progress reaches 100%
          if (peer.downloadProgress >= 100) {
            peer.syncStatus = 'synced'
            peer.lastSyncAt = new Date().toISOString()
          }
        }
      })
    }, 1000) // Every 1 second
  }
  
  // Actions
  const startEngine = async () => {
    isLoading.value = true
    // Simulate starting delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    isEngineRunning.value = true
    currentNode.value.status = 'connected'
    isLoading.value = false
  }
  
  const stopEngine = async () => {
    isLoading.value = true
    // Simulate stopping delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    isEngineRunning.value = false
    currentNode.value.status = 'offline'
    // Disconnect all peers
    peers.value.forEach(peer => {
      peer.status = 'offline'
      peer.syncStatus = 'synced'
    })
    isLoading.value = false
  }
  
  const connectToPeer = async (peer: Peer) => {
    const peerIndex = peers.value.findIndex((p: Peer) => p.id === peer.id)
    if (peerIndex === -1) return
    
    peers.value[peerIndex].status = 'connecting'
    
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    peers.value[peerIndex].status = 'connected'
    peers.value[peerIndex].syncStatus = 'syncing-downstream'
    peers.value[peerIndex].downloadProgress = 0
  }
  
  const disconnectFromPeer = async (peer: Peer) => {
    const peerIndex = peers.value.findIndex((p: Peer) => p.id === peer.id)
    if (peerIndex === -1) return
    
    peers.value[peerIndex].status = 'offline'
    peers.value[peerIndex].syncStatus = 'synced'
  }
  
  const syncWithPeer = async (peer: Peer) => {
    const peerIndex = peers.value.findIndex((p: Peer) => p.id === peer.id)
    if (peerIndex === -1) return
    
    peers.value[peerIndex].syncStatus = 'syncing-downstream'
    peers.value[peerIndex].downloadProgress = 0
  }
  
  const addNewPeer = () => {
    const newPeerId = `peer_new_${Date.now()}`
    const newPeer: Peer = {
      id: newPeerId,
      label: `New Peer ${peers.value.length + 1}`,
      status: 'offline',
      transportType: 'tcp',
      syncStatus: 'synced',
      lastSyncAt: new Date().toISOString(),
      downloadProgress: 100,
    }
    
    peers.value.push(newPeer)
  }
  
  // Lifecycle
  onMounted(() => {
    startStatusSimulation()
    startSyncProgressSimulation()
  })
  
  onUnmounted(() => {
    if (statusUpdateInterval) {
      clearInterval(statusUpdateInterval)
    }
    if (syncProgressInterval) {
      clearInterval(syncProgressInterval)
    }
  })
  
  return {
    // State
    isLoading: readonly(isLoading),
    isEngineRunning: readonly(isEngineRunning),
    syncEngine: readonly(syncEngine),
    
    // Computed
    connectedPeers: readonly(connectedPeers),
    syncingPeers: readonly(syncingPeers),
    
    // Actions
    startEngine,
    stopEngine,
    connectToPeer,
    disconnectFromPeer,
    syncWithPeer,
    addNewPeer,
  }
}

// Additional helper composable for peer management
export function usePeerManagement() {
  // Mock function to simulate discovering peers on the network
  const discoverPeers = async (): Promise<Device[]> => {
    // Simulate network discovery delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    return [
      {
        id: 'discovered_peer_001',
        label: 'Emergency Room Terminal',
        status: 'online',
        remoteAddr: '/ip4/192.168.1.500/tcp/4001',
        transportType: 'tcp',
      },
      {
        id: 'discovered_peer_002',
        label: 'Reception Desk',
        status: 'online',
        remoteAddr: '/ip4/192.168.1.600/websockets/4001',
        transportType: 'websockets',
      },
    ]
  }
  
  return {
    discoverPeers,
  }
}