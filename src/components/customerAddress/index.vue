<template>
	<div class="link">
		<el-table :data="address" border>
			<!-- <el-table-column type="selection" width="55"> </el-table-column> -->
			<el-table-column property="address" label="地址" width="400" align="center">
				<template slot-scope="scope">
					<span>{{ scope.row.address }}</span>
				</template>
			</el-table-column>

			<el-table-column property="km" label="公里" width="100" align="center">
				<template slot-scope="scope">
					<span>{{ scope.row.km }}</span>
				</template>
			</el-table-column>
			<el-table-column label="操作" width="120">
				<template slot-scope="scope">
					<el-button @click.native.prevent="deleteRow(scope.row)" type="primary" size="small">
						选择
					</el-button>
				</template>
			</el-table-column>
		</el-table>
		<!-- <div class="footer">
			<el-button @click="cancel">取消</el-button>
			<el-button @click="submit" type="primary">确定</el-button>
		</div> -->
	</div>
</template>

<script>
	import crudCustomer from '@/api/base/customer'
	export default {
		name: 'LinkMotal',
		props: {
			layerid: {
				type: String,
				default: "",
			},
			customerId: {
				type: String,
				required: true
			}
		},
		data() {
			return {
				address: []
			}
		},
		mounted() {
			crudCustomer.addressKmGet(this.customerId).then(res => {
				this.address = res.data.content
				console.log(res)
			})
		},
		methods: {
			deleteRow(row) {
				this.$parent.customerAddress(row.id, row.address)
				this.$layer.close(this.layerid)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.footer {
		display: flex;
		justify-content: end;
		margin-top: 20px;
	}
</style>
